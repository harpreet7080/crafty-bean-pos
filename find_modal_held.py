with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('id="modal-held-bills"')
if start != -1:
    print(text[start:start+1200])
else:
    print("modal-held-bills not found")
