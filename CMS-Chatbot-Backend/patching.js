const fs = require('fs');

const filesToPatch = [
    'student.py', 'teacher.py', 'timetable.py', 'results.py', 
    'attendance.py', 'upload.py', 'academic.py', 'person.py', 'admin.py'
];

for (const f of filesToPatch) {
    try {
        let content = fs.readFileSync(f, 'utf8');
        
        if (content.includes('ACTIVE USER SESSION:')) {
            // Find the ACTIVE USER SESSION block up to "DYNAMIC SCHEMAS"
            const insertionPoint = content.indexOf('    DYNAMIC SCHEMAS (For reference):');
            if (insertionPoint !== -1 && !content.includes('Target College ID')) {
                // Insert the Target College ID rule right before DYNAMIC SCHEMAS
                const injectedRule = `    - Target College ID: {user_meta.get('college') if user_meta else 'unknown'}
    - CRITICAL RULE: You MUST strictly filter results to only the user's specific college! Start EVERY pipeline with {"$match": {"college": {"$oid": "{user_meta.get('college') if user_meta else 'none'}"}}}
`;
                const newContent = content.slice(0, insertionPoint) + injectedRule + content.slice(insertionPoint);
                fs.writeFileSync(f, newContent, 'utf8');
                console.log(`Patched ${f}`);
            }
        }
    } catch (e) {
        console.error(`Error processing ${f}:`, e.message);
    }
}
