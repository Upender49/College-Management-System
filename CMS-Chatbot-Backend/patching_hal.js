const fs = require('fs');

const filesToPatch = [
    'student.py', 'teacher.py', 'timetable.py', 'results.py', 
    'attendance.py', 'upload.py', 'academic.py', 'person.py', 'admin.py', 'events.py', 'college.py'
];

for (const f of filesToPatch) {
    try {
        let content = fs.readFileSync(f, 'utf8');
        
        if (content.includes('STRICT RULES:')) {
            const regex = /STRICT RULES:\s*- Max 2 sentences\.\s*- Friendly and professional\.\s*- DO NOT mention technical terms like JSON or database\.\s*- Use simple English\./g;
            
            const replacement = `STRICT ANTI-HALLUCINATION RULES:
        - YOU MUST NEVER OUTPUT MONGODB JSON OR AGGREGATION PIPELINES (like {"$match":...}).
        - NEVER output code. If results are empty, just reply politely in plain English.
        - Max 2 sentences.
        - Friendly and professional.
        - DO NOT mention technical terms.
        - Use simple English.`;
        
            const newContent = content.replace(regex, replacement);
            
            if (newContent !== content) {
                fs.writeFileSync(f, newContent, 'utf8');
                console.log(`Patched hallucinations in ${f}`);
            }
        }
    } catch (e) {
        console.error(`Error processing ${f}:`, e.message);
    }
}
