# Script to replace em-dashes with regular dashes in index.html
with open('public/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace em-dashes with regular dashes
content = content.replace('—', '-')

with open('public/index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("Em-dashes replaced successfully!")