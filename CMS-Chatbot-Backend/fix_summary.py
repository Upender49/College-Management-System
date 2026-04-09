import glob
import os

files = glob.glob('*.py')
for f in files:
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
            
        new_content = content.replace(
            '{{"$match":...}}',
            '{{{"$match":...}}}'
        )
        
        if new_content != content:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f"Fixed {f}")
    except Exception as e:
        print(f"Error {f}: {e}")
