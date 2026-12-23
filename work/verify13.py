from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess,sys
P=Path(__file__).parent.resolve()
O=P.parent/'outputs'
with ZipFile(O/'桃灯夜行_Windows.zip') as z:
 for k in z.namelist():assert z.read(k)==(O/k).read_bytes(),k
 print('Windows payload OK',len(z.namelist()))
with TemporaryDirectory(dir=P) as tmp:
 D=Path(tmp)
 with ZipFile(O/'开发资料.zip') as z:
  z.extractall(D)
 subprocess.run(['node','work/audit23.cjs'],cwd=D,check=True)
 for script in ('build.py','manual.py'):
  subprocess.run([sys.executable,'-X','utf8','work/'+script],cwd=D,check=True)
 for file in (D/'outputs').glob('*'):
  assert file.read_bytes()==(O/file.name).read_bytes(),file
 print('Offline rebuild reproduces game, handbook, chart and images')

