using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("桃灯夜行 2.5 · 并肩守灯")]
[assembly: AssemblyProduct("桃灯夜行")]
[assembly: AssemblyVersion("2.5.0.0")]
internal static class Launcher {
    internal static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
    internal static readonly string Lib = Path.Combine(Root, "游戏组件");
    internal static readonly string Page = Path.Combine(Root, "桃灯夜行.html");
    [DllImport("user32.dll")] private static extern bool SetProcessDPIAware();
    [STAThread]
    static void Main() {
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        AppDomain.CurrentDomain.AssemblyResolve += delegate(object sender,ResolveEventArgs a) {
            string n = new AssemblyName(a.Name).Name;
            if(n!="Microsoft.Web.WebView2.Core" && n!="Microsoft.Web.WebView2.WinForms") return null;
            return Assembly.LoadFrom(Path.Combine(Lib,n + ".dll"));
        };
        try {
            if(!File.Exists(Page) || !File.Exists(Path.Combine(Lib, "WebView2Loader.dll")))
                throw new FileNotFoundException("请先完整解压，把游戏组件文件夹和桃灯夜行.html 放在启动程序旁边。");
            Run();
        } catch(Exception ex) { Fail(ex); }
    }
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run() {
        CoreWebView2Environment.SetLoaderDllFolderPath(Lib);
        Application.Run(new GameWindow());
    }
    internal static void Fail(Exception ex) {
#if QA
        File.WriteAllText(Path.Combine(Root, "check.txt"),ex.ToString());
        Environment.ExitCode=2;
#else
        MessageBox.Show("独立窗口未能启动。\n"+ex.Message+"\n\n可先用浏览器直接打开同目录的桃灯夜行.html。", "桃灯夜行", MessageBoxButtons.OK, MessageBoxIcon.Information);
#endif
    }
}

internal sealed partial class GameWindow : Form {
    readonly WebView2 game = new WebView2();
    bool exiting;
    FormWindowState previous;
    Rectangle prevBounds;
    public GameWindow() {
        Text="桃灯夜行 2.5 · 并肩守灯";
        BackColor=Color.FromArgb(5,21,28);
        StartPosition=FormStartPosition.CenterScreen;
        var area=Screen.PrimaryScreen.WorkingArea;
        var width=Math.Min(1440, Math.Min(area.Width-56, (area.Height-92)*16/9));
        ClientSize=new Size(width,width*9/16);
        MinimumSize=new Size(760,460);
        game.Dock=DockStyle.Fill;
        game.DefaultBackgroundColor=BackColor;
        Controls.Add(game);
#if QA
        Opacity=0;
        ShowInTaskbar=false;
        Location=new Point(-3000,-3000);
#endif
        Shown+=StartGame;
    }
    async void StartGame(object sender,EventArgs e) {
        try {
#if QA
            string profile=Path.Combine(Launcher.Root,"test_profile");
#else
            string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"TaodengYX","Player2");
#endif
            var env=await CoreWebView2Environment.CreateAsync(null,profile);
            await game.EnsureCoreWebView2Async(env);
            var core=game.CoreWebView2;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsZoomControlEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.IsPasswordAutosaveEnabled=false;
            var target = new Uri(Launcher.Page);
            core.WebMessageReceived+=(o,a)=> {
                if(!String.Equals(a.Source,target.AbsoluteUri,StringComparison.OrdinalIgnoreCase)||core.ContainsFullScreenElement)return;
                string msg;
                try {msg=a.TryGetWebMessageAsString();}catch(ArgumentException){return;}
                int w;
                if(msg==null||!msg.StartsWith("resize:",StringComparison.Ordinal)||!int.TryParse(msg.Substring(7),out w))return;
                if(w!=0&&w!=960&&w!=1280&&w!=1600&&w!=1920&&w!=2560&&w!=3840)return;
                var area=Screen.FromControl(this).WorkingArea;
                WindowState=FormWindowState.Normal;
                int max=Math.Min(area.Width-32,(area.Height-64)*16/9);
                int width=Math.Max(752,Math.Min(w==0?1440:w,max)/16*16);
                ClientSize=new Size(width,width*9/16);
                Location=new Point(area.Left+(area.Width-Width)/2,area.Top+(area.Height-Height)/2);
                game.Focus();
            };
            core.NavigationStarting+=(o,a)=> {
                if(!String.Equals(a.Uri,target.AbsoluteUri,StringComparison.OrdinalIgnoreCase)) {
                    Uri u;
                    if(!Uri.TryCreate(a.Uri, UriKind.Absolute,out u)||!u.IsFile||
                       !String.Equals(u.LocalPath,Launcher.Page,StringComparison.OrdinalIgnoreCase)) a.Cancel=true;
                }
            };
            core.NewWindowRequested+=(o,a)=>a.Handled=true;
            core.ContainsFullScreenElementChanged+=(o,a)=> {
                if(core.ContainsFullScreenElement) {
                    previous=WindowState;
                    prevBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
                    var screen=Screen.FromControl(this);
                    WindowState=FormWindowState.Normal;
                    FormBorderStyle=FormBorderStyle.None;
                    Bounds=screen.Bounds;
                } else {
                    FormBorderStyle=FormBorderStyle.Sizable;
                    Bounds=prevBounds;
                    WindowState=previous;
                }
            };
            core.NavigationCompleted+=(o,a)=>game.Focus();
            core.Navigate(target.AbsoluteUri);
#if QA
            await Test(core);
#endif
        } catch(Exception ex){Launcher.Fail(ex);exiting=true;Close();}
    }
    [DllImport("user32.dll")] private static extern short GetKeyState(int key);
    protected override async void OnFormClosing(FormClosingEventArgs e) {
        // WebView forwards Ctrl+W for high jump. Also reject a simultaneous host close for that chord.
        if(!exiting && e.CloseReason==CloseReason.UserClosing &&
           (ModifierKeys & (Keys.Control|Keys.Alt))==Keys.Control && GetKeyState((int)Keys.W)<0) {
            e.Cancel=true;
            return;
        }
        if(!exiting && e.CloseReason==CloseReason.UserClosing && game.CoreWebView2!=null) {
            exiting=true;e.Cancel=true;
            try {await Task.WhenAny(game.CoreWebView2.ExecuteScriptAsync("if(typeof save==='function')save()"),Task.Delay(800));}
            catch(InvalidOperationException) {}
            catch(COMException) {}
            if(!IsDisposed && IsHandleCreated) BeginInvoke(new Action(Close));
            return;
        }
        base.OnFormClosing(e);
    }
}


