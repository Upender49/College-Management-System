import glob, re
for f in glob.glob('*.py'):
    if f in ['server.py', 'events.py', 'college.py', 'verify_fixes.py']: continue
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        
        if 'ACTIVE USER SESSION:' in content:
            new_content = re.sub(
                r'(ACTIVE USER SESSION:[^\n]*\n(?:[ \t]*-[^\n]*\n)*)',
                r'\g<1>    - Target College ID: {user_meta.get("college") if user_meta else "unknown"}\n    - CRITICAL RULE: You MUST strictly filter results to only the user\'s specific college! Start EVERY pipeline with {{"$match": {{"college": {{"$oid": "{user_meta.get(\'college\') if user_meta else \'none\'}"}}}}}}\n',
                content,
                count=1
            )
            if new_content != content:
                with open(f, 'w', encoding='utf-8') as file:
                    file.write(new_content)
                print(f'Patched {f}')
    except Exception as e:
        print(f'Error modifying {f}: {e}')
