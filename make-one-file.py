# Puts the whole planner into 2027-planner.html, the single file to send to friends. Run it after changing anything.
import re,base64,pathlib
b=pathlib.Path(__file__).parent;rd=lambda p:(b/p).read_text(encoding='utf-8');s=rd('index.html')
s=re.sub(r'<link rel="preload"[^>]*>\n','',s);css='\n'.join(rd(f'css/{n}.css') for n in re.findall(r'href="css/([\w-]+)\.css"',s))
css=css.replace('url(planner-pixel.ttf)','url(data:font/ttf;base64,'+base64.b64encode((b/'css/planner-pixel.ttf').read_bytes()).decode()+')')
s=re.sub(r'(<link rel="stylesheet" href="css/[^>]*>\n)+',lambda _:'<style>\n'+css+'</style>\n',s)
s=re.sub(r'<script src="js/([\w-]+)\.js"></script>',lambda m:'<script>\n'+rd(f'js/{m[1]}.js')+'</script>',s)
assert 'src="js/' not in s and 'href="css/' not in s
(b/'2027-planner.html').write_text(s,encoding='utf-8',newline='\n');print('2027-planner.html is ready')
