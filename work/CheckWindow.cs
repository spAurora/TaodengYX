using System;
using System.Threading.Tasks;
using System.IO;
using Microsoft.Web.WebView2.Core;
internal sealed partial class GameWindow {
    async Task Key(CoreWebView2 core,string code,int vk,bool down,int modifiers){
        string data="{\"type\":\""+(down?"rawKeyDown":"keyUp")+"\",\"code\":\""+code+"\",\"key\":\""+(vk==17?"Control":code.StartsWith("F")||code.StartsWith("Arrow")?code:code.Substring(code.StartsWith("Digit")?5:3).ToLowerInvariant())+"\",\"modifiers\":"+modifiers+",\"windowsVirtualKeyCode\":"+vk+",\"nativeVirtualKeyCode\":"+vk+"}";
        await core.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent",data);
    }
    // Hidden WebView2 windows can throttle animation frames. Observe each input in game time.
    async Task Observe(CoreWebView2 core,string expr) {
        for(int tryCount=0;tryCount<80;tryCount++) {
            if(await core.ExecuteScriptAsync(expr)=="true")return;
            await Task.Delay(45);
        }
        throw new Exception(expr+" timed out "+await core.ExecuteScriptAsync("JSON.stringify([s.soul,sc.elapsed,moves,menu,p.air,p.x,sc.orbs.length])"));
    }
    async Task Test(CoreWebView2 core){
        if(core.Settings.AreBrowserAcceleratorKeysEnabled) throw new Exception("accelerators active");
        int i=0;
        while((await core.ExecuteScriptAsync("typeof t!=='undefined'&&t>0&&typeof begin==='function'"))!="true") {
            if(++i>80)throw new Exception("timeout at "+core.Source);
            await Task.Delay(120);
        }
        await core.ExecuteScriptAsync("openPanel('display18');render();");
        string png=await core.ExecuteScriptAsync("canvas.toDataURL('image/jpeg',.94).split(',')[1]");
        File.WriteAllBytes(Path.Combine(Launcher.Root,"display18.jpg"),Convert.FromBase64String(png.Trim('"')));
        await core.ExecuteScriptAsync("clicks.find(x=>x.x===330&&x.y===432).fn();");
        await Observe(core,"getLocal(slotKey+'window')==='960'");
        await Task.Delay(300);
        var resized=ClientSize;
        if(resized.Width>960||Math.Abs(resized.Width*9-resized.Height*16)>16)throw new Exception("Resize failed "+resized);
        await core.ExecuteScriptAsync("render();clicks.find(x=>x.x===173&&x.y===253).fn();render()");
        await Observe(core,"canvas.width===1920&&canvas.height===1080");
        await core.ExecuteScriptAsync("render();clicks.find(x=>x.x===486&&x.y===567).fn();closeMenu();");
        await Observe(core,"canvas.width===1280&&canvas.height===720&&getLocal(slotKey+'window')==='0'");
        string init=await core.ExecuteScriptAsync("(()=>{slot=2;begin(0);back();travel(0);p.x=305;p.ifr=20;Souls.drop(sc,sc.mobs[0]);sc.orbs[0].k=0;window.moves=[];let f=fire;fire=(j)=>{let r=f(j);if(r)moves.push(j);return r};return [screen,menu,sc.room,s.hp]})()");
        await Key(core,"ControlLeft",17,true,2);
        await Key(core,"KeyJ",74,true,2);
        await Observe(core,"moves.includes(0)&&s.soul>0");
        await Key(core,"KeyK",75,true,2);
        await Observe(core,"moves.includes(1)");
        await Key(core,"ArrowUp",38,true,2);
        await Observe(core,"p.air&&!!p.jump23&&p.jumps===1");
        await Key(core,"ArrowUp",38,false,2);
        await Observe(core,"!p.air&&p.jumps===0");
        await Key(core,"KeyW",87,true,2);
        await Observe(core,"p.air&&!!p.jump23&&p.jumps===1&&keys.KeyW");
        await Key(core,"KeyU",85,true,2);
        await Observe(core,"!!keys.KeyU&&!menu");
        await Key(core,"KeyO",79,true,2);
        await Observe(core,"!!keys.KeyO&&s.soul>0&&!menu");
        await Key(core,"KeyU",85,false,2);await Key(core,"KeyO",79,false,2);
        string result=await core.ExecuteScriptAsync("JSON.stringify([s.soul,moves,p.air,!!keys.ControlLeft,!!keys.KeyJ,!!keys.KeyK,screen,menu])");
        string pass=await core.ExecuteScriptAsync("!!(s.soul>0&&moves.includes(0)&&moves.includes(1)&&keys.ControlLeft&&keys.KeyJ&&keys.KeyK&&p.air&&screen==='game'&&!menu)");
        await Key(core,"KeyJ",74,false,2);await Key(core,"KeyK",75,false,2);await Key(core,"KeyW",87,false,2);
        foreach(int vk in new int[]{76,73,55,56,57}) {
            string code=(vk>=65?"Key":"Digit")+(char)vk;
            await Key(core,code,vk,true,2);
            await Observe(core,"!!keys."+code+"&&absorbing()&&!menu");
            await Key(core,code,vk,false,2);
        }
        await Key(core,"ControlLeft",17,false,0);
        string released=await core.ExecuteScriptAsync("(()=>{save();return !absorbing()&&!keys.KeyJ&&!Spell.codes.some(k=>keys[k])&&validHero(JSON.parse(localStorage.getItem(saveKey(2))))})()");
        if(pass!="true"||released!="true")throw new Exception(init+" / "+result+" / "+pass+" / "+released);
        foreach(int n in new int[]{2,3,4,5,6,7,8}) {
            await Key(core,"F"+n,111+n,true,0);
            await Key(core,"F"+n,111+n,false,0);
            await Observe(core,"menu===Hub20.keys['F"+n+"']");
            await core.ExecuteScriptAsync("render();back()");
        }
        File.WriteAllText(Path.Combine(Launcher.Root,"check.txt"),"PASS Ctrl+Up,Ctrl+W,Ctrl+U,Ctrl+O / J K L U I O 7 8 9 / F2,F3,F4,F5,F6,F7,F8 / resize "+resized+" / native 1080p / "+init+" / "+result+" / key-up + valid save "+released);
        Close();
    }
}

