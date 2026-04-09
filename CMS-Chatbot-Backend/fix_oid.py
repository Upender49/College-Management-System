import glob

files = glob.glob('*.py')
for f in files:
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
            
        new_content = content.replace(
            '{{"$match": {{"college": {{"$oid": "{user_meta.get(\'college\') if user_meta else \'none\'}"}}}}}}',
            '{{"$match": {{"$expr": {{"$eq": ["$college", {{"$toObjectId": "{user_meta.get(\'college\') if user_meta else \'none\'}"}}]}}}}}}'
        )
        
        new_content = new_content.replace(
            '{{"$match": {{"_id": {{"$oid": "{user_meta.get(\'college\') if user_meta else \'none\'}"}}}}}}',
            '{{"$match": {{"$expr": {{"$eq": ["$_id", {{"$toObjectId": "{user_meta.get(\'college\') if user_meta else \'none\'}"}}]}}}}}}'
        )
        
        if new_content != content:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f"Fixed PyMongo $oid operator in {f}")
    except Exception as e:
        print(f"Error reading {f}: {e}")
