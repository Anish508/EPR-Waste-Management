import { NextResponse } from 'next/server';
import { executeSnowflakeQuery } from '@/lib/snowflake';

export const dynamic = 'force-dynamic';

const getDbSchemaContext = () => {
  const db = process.env.SNOWFLAKE_DATABASE || 'CIRCULARIQ';
  const schema = process.env.SNOWFLAKE_SCHEMA || 'ML';
  return `Snowflake Database Schema (Database: ${db}, Schema: ${schema}):`;
};

const EXACT_SNOWFLAKE_SCHEMA_PROMPT = `
${getDbSchemaContext()}
Full Table Path: CIRCULARIQ.ML.TABLE_NAME

### EXACT TABLE SCHEMAS (DO NOT INVENT COLUMNS):

1. CIRCULARIQ.ML.DIM_BUSINESS_UNIT
Columns:
- BUSINESS_UNIT_ID (VARCHAR)
- BUSINESS_UNIT_NAME (VARCHAR)
- BUSINESS_UNIT_TYPE (VARCHAR)
- LOCATION (VARCHAR)
- COMPANY_ID (VARCHAR)
- CREATED_AT (TIMESTAMP_NTZ)

2. CIRCULARIQ.ML.DIM_COMPANY
Columns:
- COMPANY_ID (VARCHAR)
- COMPANY_NAME (VARCHAR)
- EPR_REGISTRATION_NUMBER (VARCHAR)
- GST_NUMBER (VARCHAR)
- ORGANIZATION_ID (VARCHAR)
- ANNUAL_TARGET_TONS (FLOAT)
- COMPANY_STATUS (VARCHAR)
- CREATED_AT (TIMESTAMP_NTZ)

3. CIRCULARIQ.ML.DIM_MATERIAL
Columns:
- MATERIAL_ID (VARCHAR)
- MATERIAL_NAME (VARCHAR)
- MATERIAL_CODE (VARCHAR - PET, HDPE, LDPE, PP, PVC, PS)
- MATERIAL_CATEGORY (VARCHAR)
- EMISSION_FACTOR (FLOAT)
- RECYCLING_FACTOR (FLOAT)
- DESCRIPTION (VARCHAR)

4. CIRCULARIQ.ML.DIM_PRODUCT
Columns:
- PRODUCT_ID (VARCHAR)
- PRODUCT_NAME (VARCHAR)
- SKU (VARCHAR)
- COMPANY_ID (VARCHAR)
- MATERIAL_CODE (VARCHAR)
- PLASTIC_WEIGHT_GRAMS (FLOAT)
- UNITS_SOLD_ANNUAL (NUMBER)
- CREATED_AT (TIMESTAMP_NTZ)

5. CIRCULARIQ.ML.FACT_COLLECTION_PERFORMANCE
Columns:
- COLLECTION_ID (VARCHAR)
- REQUEST_NUMBER (VARCHAR)
- COMPANY_ID (VARCHAR)
- AGENCY_ID (VARCHAR)
- MATERIAL_CATEGORY (VARCHAR)
- WEIGHT_KG (FLOAT)
- WEIGHT_TONS (FLOAT)
- STATUS (VARCHAR)
- TARGET_DATE (DATE)
- COMPLETED_DATE (DATE)
- CREATED_AT (TIMESTAMP_NTZ)

6. CIRCULARIQ.ML.FACT_EPR_PERFORMANCE
Columns:
- COMPANY_ID (VARCHAR)
- YEAR (NUMBER)
- PLASTIC_GENERATED_TONS (FLOAT)
- OFFICIAL_TARGET_TONS (FLOAT)
- OFFICIAL_COLLECTED_TONS (FLOAT)
- OFFICIAL_RECYCLED_TONS (FLOAT)
- OFFICIAL_COMPLIANCE_PERCENT (FLOAT)
- OPERATIONAL_COLLECTED_TONS (FLOAT)
- PENDING_COLLECTION_TONS (FLOAT)
- OPERATIONAL_RECEIVED_TONS (FLOAT)
- OPERATIONAL_RECYCLED_TONS (FLOAT)
- OPERATIONAL_RECYCLING_RATE_PERCENT (FLOAT)
- OPERATIONAL_EPR_ACHIEVEMENT_PERCENT (FLOAT)
- REMAINING_EPR_TARGET_TONS (FLOAT)
- COLLECTION_REQUEST_COUNT (NUMBER)
- RECYCLING_RECORD_COUNT (NUMBER)
- AVERAGE_RECOVERY_RATE (FLOAT)

7. CIRCULARIQ.ML.FACT_PRODUCT_PERFORMANCE
Columns:
- PRODUCT_ID (VARCHAR)
- COMPANY_ID (VARCHAR)
- MATERIAL_CODE (VARCHAR)
- PLASTIC_WEIGHT_GRAMS (FLOAT)
- UNITS_SOLD_ANNUAL (NUMBER)
- PLASTIC_GENERATED_TONS (FLOAT)

### RELATIONSHIPS FOR JOIN QUERIES:
- DIM_COMPANY.COMPANY_ID = FACT_EPR_PERFORMANCE.COMPANY_ID
- DIM_COMPANY.COMPANY_ID = FACT_COLLECTION_PERFORMANCE.COMPANY_ID
- DIM_COMPANY.COMPANY_ID = FACT_PRODUCT_PERFORMANCE.COMPANY_ID
- DIM_COMPANY.COMPANY_ID = DIM_BUSINESS_UNIT.COMPANY_ID
- DIM_PRODUCT.PRODUCT_ID = FACT_PRODUCT_PERFORMANCE.PRODUCT_ID
- DIM_MATERIAL.MATERIAL_CODE = DIM_PRODUCT.MATERIAL_CODE
- DIM_MATERIAL.MATERIAL_CODE = FACT_PRODUCT_PERFORMANCE.MATERIAL_CODE

### STRICT SQL RULES:
1. NEVER invent column names (e.g., DO NOT use TARGET_METRIC_TONS, TARGET_TONS, EPR_TARGET_TONS; use OFFICIAL_TARGET_TONS or REMAINING_EPR_TARGET_TONS).
2. For EPR achievement %, use OPERATIONAL_EPR_ACHIEVEMENT_PERCENT or OFFICIAL_COMPLIANCE_PERCENT.
3. For company names, JOIN CIRCULARIQ.ML.DIM_COMPANY.
4. Prefer fully qualified table names (e.g. CIRCULARIQ.ML.FACT_EPR_PERFORMANCE).
5. Generate ONLY a single SELECT query wrapped in \`\`\`sql ... \`\`\` block. No explanations before or after.
`;

function sanitizeAnswer(rawText: string): string {
  if (!rawText) return '';
  let text = rawText
    .replace(/<[^>]*>/g, '') // Strip HTML tags completely
    .replace(/^Here (are|is)[^\n]*\n*/i, '') // Remove "Here are 2-3 concise executive bullet points..."
    .replace(/^(Below (are|is)|Based on the)[^\n]*\n*/i, '')
    .trim();
  return text;
}

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt string is required.' }, { status: 400 });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    let generatedSql = '';

    if (groqApiKey && groqApiKey.trim().length > 0 && !groqApiKey.includes('your_groq_api_key')) {
      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are an expert Snowflake SQL generator for CircularIQ.
Given a question, output ONLY a single valid SELECT statement using ONLY the columns listed in the schema.
Do NOT invent columns like TARGET_METRIC_TONS.
Wrap your query in \`\`\`sql ... \`\`\` block.

${EXACT_SNOWFLAKE_SCHEMA_PROMPT}`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.0,
          max_tokens: 500
        })
      });

      if (groqResponse.ok) {
        const groqData = await groqResponse.json();
        const content = groqData.choices?.[0]?.message?.content || '';
        const sqlMatch = content.match(/```sql([\s\S]*?)```/i) || content.match(/SELECT[\s\S]*/i);
        if (sqlMatch) {
          generatedSql = (sqlMatch[1] || sqlMatch[0]).trim();
        }
      }
    }

    // Heuristic Exact SQL Fallbacks if Groq API key is missing or invalid
    if (!generatedSql) {
      const lower = prompt.toLowerCase();
      if (lower.includes('below') || lower.includes('lagging') || lower.includes('pending target') || lower.includes('attention')) {
        generatedSql = `SELECT DC.COMPANY_NAME, FEP.YEAR, FEP.OFFICIAL_TARGET_TONS, FEP.OPERATIONAL_COLLECTED_TONS, FEP.REMAINING_EPR_TARGET_TONS, FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT FROM CIRCULARIQ.ML.FACT_EPR_PERFORMANCE FEP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FEP.COMPANY_ID = DC.COMPANY_ID WHERE FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT < 100 ORDER BY FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT ASC;`;
      } else if (lower.includes('most plastic') || lower.includes('highest plastic') || lower.includes('top plastic') || lower.includes('total plastic')) {
        generatedSql = `SELECT DC.COMPANY_NAME, SUM(FPP.PLASTIC_GENERATED_TONS) AS TOTAL_PLASTIC_TONS FROM CIRCULARIQ.ML.FACT_PRODUCT_PERFORMANCE FPP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FPP.COMPANY_ID = DC.COMPANY_ID GROUP BY DC.COMPANY_NAME ORDER BY TOTAL_PLASTIC_TONS DESC LIMIT 5;`;
      } else if (lower.includes('pending collection') || lower.includes('transit') || lower.includes('requests')) {
        generatedSql = `SELECT FCP.REQUEST_NUMBER, DC.COMPANY_NAME, FCP.MATERIAL_CATEGORY, FCP.WEIGHT_TONS, FCP.STATUS, FCP.TARGET_DATE FROM CIRCULARIQ.ML.FACT_COLLECTION_PERFORMANCE FCP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FCP.COMPANY_ID = DC.COMPANY_ID WHERE FCP.STATUS = 'PENDING' ORDER BY FCP.TARGET_DATE DESC;`;
      } else if (lower.includes('recycling rate') || lower.includes('rate of each')) {
        generatedSql = `SELECT DC.COMPANY_NAME, FEP.OFFICIAL_TARGET_TONS, FEP.OPERATIONAL_RECYCLED_TONS, FEP.OPERATIONAL_RECYCLING_RATE_PERCENT, FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT FROM CIRCULARIQ.ML.FACT_EPR_PERFORMANCE FEP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FEP.COMPANY_ID = DC.COMPANY_ID ORDER BY FEP.OPERATIONAL_RECYCLING_RATE_PERCENT DESC;`;
      } else if (lower.includes('product') || lower.includes('sku')) {
        generatedSql = `SELECT DP.SKU, DP.PRODUCT_NAME, DC.COMPANY_NAME, DP.MATERIAL_CODE, DP.PLASTIC_WEIGHT_GRAMS, DP.UNITS_SOLD_ANNUAL, FPP.PLASTIC_GENERATED_TONS FROM CIRCULARIQ.ML.DIM_PRODUCT DP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON DP.COMPANY_ID = DC.COMPANY_ID JOIN CIRCULARIQ.ML.FACT_PRODUCT_PERFORMANCE FPP ON DP.PRODUCT_ID = FPP.PRODUCT_ID ORDER BY FPP.PLASTIC_GENERATED_TONS DESC LIMIT 10;`;
      } else if (lower.includes('apex') || lower.includes('summary of')) {
        generatedSql = `SELECT DC.COMPANY_NAME, FEP.YEAR, FEP.OFFICIAL_TARGET_TONS, FEP.OPERATIONAL_COLLECTED_TONS, FEP.OPERATIONAL_RECYCLED_TONS, FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT FROM CIRCULARIQ.ML.FACT_EPR_PERFORMANCE FEP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FEP.COMPANY_ID = DC.COMPANY_ID WHERE LOWER(DC.COMPANY_NAME) LIKE '%apex%' OR LOWER(DC.COMPANY_NAME) LIKE '%aquapure%' ORDER BY FEP.YEAR DESC;`;
      } else if (lower.includes('compare')) {
        generatedSql = `SELECT DC.COMPANY_NAME, FEP.OFFICIAL_TARGET_TONS, FEP.OPERATIONAL_COLLECTED_TONS, FEP.OPERATIONAL_RECYCLED_TONS, FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT FROM CIRCULARIQ.ML.FACT_EPR_PERFORMANCE FEP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FEP.COMPANY_ID = DC.COMPANY_ID ORDER BY FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT DESC;`;
      } else {
        generatedSql = `SELECT DC.COMPANY_NAME, FEP.YEAR, FEP.OFFICIAL_TARGET_TONS, FEP.OPERATIONAL_COLLECTED_TONS, FEP.OPERATIONAL_RECYCLED_TONS, FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT FROM CIRCULARIQ.ML.FACT_EPR_PERFORMANCE FEP JOIN CIRCULARIQ.ML.DIM_COMPANY DC ON FEP.COMPANY_ID = DC.COMPANY_ID ORDER BY FEP.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT DESC LIMIT 10;`;
      }
    }

    // 2. Execute SQL against Snowflake
    const { rows, source, queryTimeMs } = await executeSnowflakeQuery(generatedSql);

    // 3. Synthesize Executive Natural Language Answer with Groq LLM
    let naturalAnswer = '';

    if (groqApiKey && groqApiKey.trim().length > 0 && !groqApiKey.includes('your_groq_api_key')) {
      const groqSynthesis = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are CircularIQ AI Analyst. Summarize the returned Snowflake dataset into pure business insights.
STRICT RULES:
1. Do NOT include intro meta-phrases (e.g., "Here are 2-3 concise bullet points...", "Based on the Snowflake dataset..."). Start directly with bullet points or summary facts.
2. Do NOT use HTML tags (e.g. no <p>, no <div>, no <span>). Use clean markdown formatting only (bold **text**, bullet points •).
3. Do NOT include technical system details or query log chatter. Focus ONLY on company names, metrics, tonnages, percentages, and actionable findings.`
            },
            {
              role: 'user',
              content: `User Question: "${prompt}"\nReturned Rows: ${JSON.stringify(rows.slice(0, 8))}`
            }
          ],
          temperature: 0.1,
          max_tokens: 350
        })
      });

      if (groqSynthesis.ok) {
        const synthData = await groqSynthesis.json();
        const rawContent = synthData.choices?.[0]?.message?.content || '';
        naturalAnswer = sanitizeAnswer(rawContent);
      }
    }

    if (!naturalAnswer) {
      if (rows.length === 0) {
        naturalAnswer = `No records matched your query parameters in Snowflake.`;
      } else {
        const topRow = rows[0];
        const countStr = `${rows.length} record${rows.length > 1 ? 's' : ''}`;
        if (topRow.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT !== undefined || topRow.OFFICIAL_COMPLIANCE_PERCENT !== undefined) {
          const score = topRow.OPERATIONAL_EPR_ACHIEVEMENT_PERCENT ?? topRow.OFFICIAL_COMPLIANCE_PERCENT ?? 0;
          naturalAnswer = `• Retrieved **${countStr}** from EPR Performance metrics.\n• Top compliance achievement: **${topRow.COMPANY_NAME || 'Company'}** at **${score}%**.`;
        } else if (topRow.PLASTIC_GENERATED_TONS !== undefined || topRow.TOTAL_PLASTIC_TONS !== undefined) {
          const val = topRow.PLASTIC_GENERATED_TONS ?? topRow.TOTAL_PLASTIC_TONS ?? 0;
          naturalAnswer = `• **${topRow.COMPANY_NAME || topRow.PRODUCT_NAME}** accounts for **${val} MT** plastic volume.\n• Calculated across **${countStr}**.`;
        } else {
          naturalAnswer = `• Retrieved **${countStr}** from Snowflake tables.`;
        }
      }
    }

    // 4. Build Visualizer Chart Data
    const chartData = rows.slice(0, 7).map((row) => {
      const keys = Object.keys(row);
      const labelKey = keys.find((k) => k.includes('NAME') || k.includes('SKU') || k.includes('CODE') || k.includes('CATEGORY')) || keys[0];
      const valKey = keys.find((k) => typeof row[k] === 'number') || keys[1];

      return {
        name: String(row[labelKey] || 'N/A').substring(0, 18),
        value: typeof row[valKey] === 'number' ? row[valKey] : 0,
        metric: valKey
      };
    });

    return NextResponse.json({
      answer: sanitizeAnswer(naturalAnswer),
      sql: generatedSql,
      rows,
      chartData: chartData.some((c) => c.value > 0) ? chartData : null,
      source,
      queryTimeMs
    });
  } catch (error: any) {
    console.error('AI Analyst API Error:', error);
    return NextResponse.json({ error: error.message || 'AI Analyst failed to process request' }, { status: 500 });
  }
}
