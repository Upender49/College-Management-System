const fs = require('fs');
const glob = require('glob'); // Not using glob, just readdirSync

const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.py') && !['server.py', 'events.py', 'college.py', 'verify_fixes.py'].includes(f));

for (const f of files) {
    try {
        let content = fs.readFileSync(f, 'utf8');
        if (content.includes('ACTIVE USER SESSION:')) {
            const regex = /(ACTIVE USER SESSION:[^\n]*\n(?:[ \t]*-[^\n]*\n)*)/;
            const replacement = `$1    - Target College ID: {user_meta.get("college") if user_meta else "unknown"}\n    - CRITICAL RULE: You MUST strictly filter results to only the user's specific college! Start EVERY pipeline with {{"$match": {{"college": {{"$oid": "{user_meta.get('college') if user_meta else 'none'}"}}}}}}\n`;
            
            const newContent = content.replace(regex, replacement);
            if (newContent !== content) {
                fs.writeFileSync(f, newContent, 'utf8');
                console.log(`Patched ${f}`);
            }
        }
    } catch (e) {
        console.error(`Error patching ${f}:`, e);
    }
}
