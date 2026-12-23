from pathlib import Path
import re,zipfile,hashlib,base64
P=Path(__file__).resolve().parent
out=P.parent/'outputs'
html=(out/'桃灯夜行.html').read_bytes()
names=re.search("names='([^']+)'",(P/'build.py').read_text(encoding='utf-8')).group(1).split()
paths=['build.py','shell.html','sim.cjs','prompts.txt']+[n+'.js' for n in names]+['art%d.png'%i for i in range(10)]
paths+=['GameWindow.cs','CheckWindow.cs','compile.ps1','keycheck.py']+['wv2/'+p.name for p in (P/'wv2').iterdir() if p.is_file()]
paths+=['worldtest.cjs','patroltest.cjs','towertest.cjs','playthrough.py','handbook.txt','source_note.txt','package.py','pictures.py','manual.py','manual_shell.html','codexdata.cjs','checkdocs.py','forge_preview.html','roads.html','artresearch.html','systemresearch.html','fieldresearch.html','gear_spec.md','hero_spec.md','scene_spec.md']
paths += [n+'.jpg' for n in ['gatehouse','mapnew','fieldnew','sealnew','recast','forge','vboss','roadnew','musicnew']]
paths+=['update13.py','release13.py','creatures13.py','qa_market13.py','qa_sound14.py','qa_visit13.py','qa_strike13.py']
paths+=[n+'.md' for n in 'market feast bamboo after pairs bowl mob_delta fx_delta hero_delta sound_delta'.split()]
paths+=[n+'.jpg' for n in 'bridge12 town12 creatures13 strike13 calendar13 market13 night13 lantern13 visit13 quest13 bamboo13 bamboomap13 pairs13 river13'.split()]
paths+=['atlas14.html','album14.html','update14.py','looks14.py']
paths+=[n+'.md' for n in 'wardrobe fashion_art motions score landmarks mine guild city14 traces'.split()]
paths+=['qa_'+n+'14.py' for n in 'gear guild haul port traces'.split()]
paths+=[n+'14.jpg' for n in 'dress mine minepanel traces tale guild port street landmarks looks haul receipt hunt relics score ferry'.split()]
paths+=['update15.py','verify13.py','endcheck14.py']
paths+=['qa_'+n+'15.py' for n in 'steps climb ascent score raid farm'.split()]
paths+=[n+'.md' for n in 'horizon skyline perch tempering hunt raid overlord sound15'.split()]
paths+=[n+'15.jpg' for n in 'home top kite bridge echo depth field combat raid bride climb temper hunt prey skyline horizon'.split()]
paths+=['update16.py','balance-end16.txt']
paths+=['qa_'+n+'16.py' for n in 'balance chase craft fells regalia sound steps'.split()]
paths+=[n+'16.md' for n in 'balance craft perch regalia scenery skyline sound theatre'.split()]
paths+=[n+'16.jpg' for n in 'home high top track fells sky cave ropes cloth craft regalia raid newboss perch scenery skyline theatre'.split()]
paths+=['update17.py','resonance17.wav']
paths+=['qa_'+n+'17.py' for n in 'armory footholds lineage resonance spell victory'.split()]
paths+=[n+'17.md' for n in 'armory flourish folio footholds lineage moves resonance sorcery'.split()]
paths+=[n+'17.jpg' for n in 'flourish folio sorcery looting victory ice ink'.split()]
paths+=['update18.py','chime18.wav']
paths+=['qa_'+n+'18.py' for n in 'bounty chime crest folio forage forge icon school scroll storage gallery migrate'.split()]
paths+=[n+'18.md' for n in 'bounty chime crest folio forage forge icon school scroll storage weapon raiment'.split()]
paths+=[n+'18.jpg' for n in 'bounty crest display folio forage forge icon scroll storage town wish gallery'.split()]
paths+=['update20.py','study20.md','guide20.md','hub20.jpg','dojo20.jpg','qa_hub20.py','qa_entry20.py','start20.jpg','town20.jpg','passives20.jpg']
for n in 'satchel20 sigil20 mastery20 farm20 realm20 costume20 looter20'.split():paths.extend([n+'.md',n+'.jpg','qa_'+n+'.py'])
paths+=['qa_high21.py','qa_preview21.py','qa_cooldown21.py','bridge21.jpg','preview21.jpg','cooldown21.jpg','preview21.md','cooldown21.md']
paths+=['installer/'+n for n in ('Game.wxs','README.md','payload.txt','build.ps1','verify.ps1')]
paths+=['qa_motion22.py','eaves22.jpg','hut22.jpg','passivehud22.jpg']
for n in 'cool22 forge22 glow22 passive22 ledge22'.split():paths.extend([n+'.md',n+'.jpg','qa_'+n+'.py'])
paths+=['audit23.cjs','qa_render23.py','qa_layers23.py','architecture23.md','martial23.md','mystic23.md','display23.jpg','preview23.jpg','preview23.md']
for n in 'jump23 atlas23 tech23 boss23 sigil23'.split():
 paths.extend([n+'.md','qa_'+n+'.py'])
 if n!='tech23':paths.append(n+'.jpg')
paths+=['tree24.md','qa_tree24.py']
for n in 'mastery24 folio24 volts24 blade24 rune24 bow24 fist24'.split():
 paths.extend([n+'.md','qa_'+n+'.py',n+'.jpg'])
paths+=['school24.jpg','preview24.jpg','qa_moves24.py']
for n in 'keys25 bag25 strike25 team25'.split():
 paths.extend([n+'.md',n+'.jpg','qa_'+n+'.py'])
paths+=['audio25.wav','qa_audio25.py','audio25.md','lobby25.jpg','duo25.jpg','coop25.md','qa_coop25.py','raid25.md','qa_raid25.cjs','peerlib25.LICENSE','peer25.md','qa_peer25.py']
paths.extend(str(k.relative_to(P).as_posix()) for k in sorted((P/'relay25').rglob('*')) if k.is_file() and '__pycache__' not in k.parts and k.suffix not in ('.log','.tmp'))
for n in 'net26 avatars26 swarm26 loot26 strike26 trade26 crew26 route26 online26'.split():
 paths.extend([n+'.md','qa_'+n+'.py'])
paths.extend([n+'26.jpg' for n in 'crew crewhud crewroom exchange gather party'.split()])
paths.extend([n+'27.md' for n in 'aura blade bow burst duo effects fist luster rune'.split()])
paths.extend(['qa_'+n+'27.py' for n in 'aura burst duo effects luster'.split()])
paths+=['gallery27.jpg','settings27.jpg']
archive=out/'开发资料.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for k in paths:
  z.write(P/k,'work/'+k)
  if k.endswith('.png'):assert base64.b64encode((P/k).read_bytes()) in html
  if k.endswith('.js') and not k.startswith('relay25/'):assert (P/k).read_text(encoding='utf-8-sig').encode() in html.replace(b'\r\n',b'\n')
 z.write(P/'source_note.txt','开发说明.txt')
with zipfile.ZipFile(archive) as z:assert z.testzip()==None
# PeerJS is bundled for optional rooms. Other scripts and the shell remain self-contained.
local=html.replace(b'\r\n',b'\n').replace((P/'peerlib25.js').read_text(encoding='utf8').encode(),b'')
assert all(x not in local for x in [b'<script src=',b'fetch(',b'XMLHttpRequest(',b'/*ATLAS*/',b'<!--MODULES-->'])
(out/'操作与存档说明.txt').write_text((P/'handbook.txt').read_text(encoding='utf-8-sig'),encoding='utf-8-sig')
print(len(paths),len(html),hashlib.sha256(html).hexdigest())
bundle=out/'桃灯夜行_Windows.zip'
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for name in ['桃灯夜行.exe','桃灯夜行.html','操作与存档说明.txt','攻略研究与单机设计手册.html','强化光效图谱.html','百妖动作图鉴.html','桃灯原声集.html']:
  z.write(out/name,name)
 for p in (out/'游戏组件').iterdir():
  if p.is_file():z.write(p,'游戏组件/'+p.name)
with zipfile.ZipFile(bundle) as z:assert z.testzip()==None


