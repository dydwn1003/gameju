"""Build standalone, isolated Korean playtest from the offline QA build."""
from pathlib import Path
import subprocess,sys,tempfile
here=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
 f=Path(tmp)/'game.html'
 subprocess.run([sys.executable,here/'build.py',f,'저승사자 키우기 · 1.1.2 체험판'],check=True)
 game=f.read_text()
game=game.replace('localStorage','playStore').replace('<head>', '''<head><link rel="icon" href="data:,"><script>
window.__tour = location.hash!=='#story';
window.__rookie = !window.__tour;
const playStore = (() => {
 const key='reaper112.journey.'+(__tour?'tour':'story')+'.';
 const memory=new Map();
 let store;
 try {store=window.localStorage; store.setItem(key+'check','1');store.removeItem(key+'check')}catch(e){store=null}
 return {getItem:k=>store?store.getItem(key+k):memory.get(k)??null,
 setItem:(k,v)=>store?store.setItem(key+k,v):memory.set(k,String(v)),
 removeItem:k=>store?store.removeItem(key+k):memory.delete(k), temporary:!store};
})();
</script>''',1)
game=game.replace('</body>',(here/'quick.html').read_text()+'</body>')
out=Path(sys.argv[1])
out.write_text(game.replace('<body>', '<body><noscript style="position:fixed;inset:0;z-index:999999;background:#191630;color:white;padding:32px">이 미리보기에서는 게임을 실행할 수 없어요. Chrome 또는 Safari에서 테스트 링크를 열어 주세요.</noscript>'))
