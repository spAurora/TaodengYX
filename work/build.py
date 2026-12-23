from pathlib import Path
from base64 import b64encode
P=Path(__file__).resolve().parent
out=P.parent/'outputs'
out.mkdir(exist_ok=True)
names='lore letters flavour roads vessel gear skills sound resonance hero mobs scenery vfx talisman fishing honor wind player spirit souls haunt city ghostroad shrine world market feast bamboo after bowl pairs hudart vista score landmarks wardrobe guild traces mine haul tempering hunt perch horizon skyline overlord raid climb regalia craft fells theatre extras codex17 lineage armory sorcery flourish footholds folio spell impact school scroll18 wish18 forage bounty18 forge18 storage18 chime18 crest18 display18 gallery18 weapon18 raiment18 sigil20 looter20 satchel20 mastery20 farm20 realm20 costume20 hub20 dojo20 preview21 ledge22 frame22 render23 atlas23 jump23 boss23 martial23 mystic23 tech23 sigil23 tree24 moves24 volts24 blade24 rune24 bow24 fist24 luster27 blade27 rune27 bow27 fist27 aura27 burst27 strike25 peerlib25 peer25 direct25 relay25 raid25 duo27 team25 party25 coop25 net26 avatars26 swarm26 loot26 strike26 trade26 crew26 route26 online26 validate main battle view journey patrol menus'.split()
html=(P/'shell.html').read_text(encoding='utf-8-sig').replace('/*ATLAS*/',','.join('"data:image/png;base64,'+b64encode((P/f'art{i}.png').read_bytes()).decode()+'"' for i in range(10)))
def get(n):
 return (P/(n+'.js')).read_text(encoding='utf-8-sig')
mods=['<script>\n'+get(f)+'\n</script>' for f in names]
output=out/'桃灯夜行.html'
output.write_text(html.replace('<!--MODULES-->','\n'.join(mods)),encoding='utf-8')
print(output,output.stat().st_size)
