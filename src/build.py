# Builds index.html (one offline file) from template.html, game.js, three.min.js and the parts below.
import pathlib,sys
d=pathlib.Path(__file__).parent
t=(d/'template.html').read_text()
game=(d/'game.js').read_text()
game=game.replace('{{SOUND}}',(d/'parts/sound.js').read_text()).replace('{{SHOP}}',(d/'parts/shop.js').read_text()).replace('{{LEVELS}}',(d/'parts/levels.js').read_text())
t=t.replace('{{FONT}}',(d/'parts/font.html').read_text()).replace('{{THREE}}',(d/'three.min.js').read_text())
t=t.replace('<script src="game.js"></script>','<script>\n'+game+'</script>')
out=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else d.parent/'index.html'
out.write_text(t);print(out,len(t))
