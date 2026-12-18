using System;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Drawing;
using System.Web.Script.Serialization;
using Windows.Media.Ocr;
using Windows.Globalization;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Reader {
    static async Task<T> Finish<T>(Windows.Foundation.IAsyncOperation<T> op) {
        while (op.Status == Windows.Foundation.AsyncStatus.Started) await Task.Delay(15);
        try { return op.GetResults(); } finally { op.Close(); }
    }
    public static async Task<string> Read(byte[] bytes) {
        var engine = OcrEngine.TryCreateFromLanguage(new Language("en-US"));
        if(engine==null) throw new Exception("Install English OCR in Windows language options, or enter the details manually.");
        using(var stream = new InMemoryRandomAccessStream()) {
            using(var writer = new DataWriter(stream)) {
                writer.WriteBytes(bytes);
                await Finish<uint>(writer.StoreAsync());
                writer.DetachStream();
            }
            stream.Seek(0);
            var decoder=await Finish<BitmapDecoder>(BitmapDecoder.CreateAsync(stream));
            using(var bitmap=await Finish<SoftwareBitmap>(decoder.GetSoftwareBitmapAsync(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Ignore))) {
                var result=await Finish<OcrResult>(engine.RecognizeAsync(bitmap));
                return new JavaScriptSerializer().Serialize(result.Lines.Select(l=>new {
                    text=l.Text, words=l.Words.Select(w=>new {text=w.Text,x=w.BoundingRect.X,y=w.BoundingRect.Y,w=w.BoundingRect.Width,h=w.BoundingRect.Height})
                }));
            }
        }
    }
}

sealed class Pacewise : Form {
    readonly WebView2 view = new WebView2();
    readonly string root=AppDomain.CurrentDomain.BaseDirectory;
    const string origin="https://pacewise.local/";
    readonly bool smoke;
    bool compact;
    Rectangle previousBounds;
    FormWindowState previousState;
    bool previousPin;
    void ToggleCompact(CoreWebView2 core) {
        compact=!compact;
        if(compact){
            var display=Screen.FromControl(this).WorkingArea;
            previousState=WindowState;
            previousPin=TopMost;
            WindowState=FormWindowState.Normal;
            previousBounds=Bounds;
            MinimumSize=new Size(400,470);
            int width=Math.Min(display.Width, (int)(476*CreateGraphicsDpi()/96f));
            Bounds=new Rectangle(display.Right-width,display.Top,width,display.Height);
            TopMost=true;
        }else{
            TopMost=previousPin;
            MinimumSize=new Size(840,640);
            Bounds=previousBounds;
            WindowState=previousState;
        }
        core.PostWebMessageAsString("compact:"+compact);
        core.PostWebMessageAsString("pin:"+TopMost);
    }
    float CreateGraphicsDpi(){using(var g=CreateGraphics())return g.DpiX;}
    public Pacewise(bool test) {
        smoke=test;
        Text="Pacewise   /   Umamusume career companion";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Color.FromArgb(244,245,250);
        MinimumSize=new Size(840,640);
        var area=Screen.PrimaryScreen.WorkingArea;
        Size=new Size(Math.Min(1440,area.Width-30), Math.Min(970,area.Height-32));
        if(test){ClientSize=new Size(1320,890); ShowInTaskbar=false; Opacity=0;}
        view.Dock=DockStyle.Fill;
        Controls.Add(view);
        Shown+=async (o,e)=> {
            try { await Init(); }
            catch(Exception ex){Fail(ex.ToString());}
        };
    }
    void Fail(string error) {
        if(smoke) Console.Error.WriteLine(error);
        else MessageBox.Show("Could not start Pacewise. Check that Microsoft Edge WebView2 Runtime is installed.\n\n"+error,Text);
        Environment.ExitCode=1; Close();
    }
    async Task Init() {
        var folder=smoke?Path.Combine(root,@"..\build\TestProfile"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),@"Pacewise\Browser");
        var env=await CoreWebView2Environment.CreateAsync(null,folder);
        await view.EnsureCoreWebView2Async(env);
        var core=view.CoreWebView2;
        core.Settings.AreHostObjectsAllowed=false;
        core.Settings.IsPasswordAutosaveEnabled=false;
        core.Settings.IsGeneralAutofillEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.NewWindowRequested+=(s,e)=>e.Handled=true;
        core.DownloadStarting+=(s,e)=>{
            e.Handled=true;
            if(!e.DownloadOperation.Uri.StartsWith("blob:"+origin,StringComparison.Ordinal)){
                e.Cancel=true;return;
            }
            var deferral=e.GetDeferral();
            BeginInvoke((Action)(()=>{
                try{
                    using(var dlg=new SaveFileDialog()){
                        dlg.Filter="Pacewise backup (*.json)|*.json";
                        dlg.DefaultExt="json";
                        dlg.FileName="Pacewise-"+DateTime.Now.ToString("yyyy-MM-dd-HHmm")+".json";
                        if(dlg.ShowDialog(this)==DialogResult.OK)e.ResultFilePath=dlg.FileName;
                        else e.Cancel=true;
                    }
                }finally{deferral.Complete();}
            }));
        };
        core.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!=origin+"index.html";
        core.SetVirtualHostNameToFolderMapping("pacewise.local",Path.Combine(root,"ui"),CoreWebView2HostResourceAccessKind.Deny);
        core.WebMessageReceived+=async (s,e)=>{
            if(e.Source!=origin+"index.html") return;
            var msg=e.TryGetWebMessageAsString();
            if(msg=="compact"){ToggleCompact(core);return;}
            if(msg=="pin"){TopMost=!TopMost;core.PostWebMessageAsString("pin:"+TopMost);return;}
            if(!msg.StartsWith("ocr:") || msg.Length>32000000) return;
            var parts=msg.Split(new[]{':'},3);
            int id;
            if(parts.Length!=3 || !int.TryParse(parts[1],out id))return;
            string output;
            try {output=await Reader.Read(Convert.FromBase64String(parts[2]));}
            catch(Exception ex){output=new JavaScriptSerializer().Serialize(new {error=ex.Message});}
            if(!view.IsDisposed)core.PostWebMessageAsString("ocr:"+id+":"+output);
        };
        if(smoke) core.NavigationCompleted+=async (s,e)=>{
            try {
                if(!e.IsSuccess)throw new Exception(e.WebErrorStatus.ToString());
                if(Environment.GetCommandLineArgs().Contains("--probe"))await core.ExecuteScriptAsync("window.probe=true");
                await core.ExecuteScriptAsync(File.ReadAllText(Path.Combine(root,@"..\tests\smoke.js")));
                for(int i=0;i<240;i++){
                    await Task.Delay(180);
                    var state=await core.ExecuteScriptAsync("window.testState||''");
                    if(state=="\"\"")continue;
                    if(state.StartsWith("\"shot-")){
                        using(var f=File.Create(Path.Combine(root,@"..\build\"+state.Trim('"')+".png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
                        await core.ExecuteScriptAsync("window.testState=''");
                    } else {
                        Console.WriteLine(state);
                        if(state!="\"pass\"")Environment.ExitCode=1;
                        Close();return;
                    }
                }
                Fail("UI test timeout");
            }catch(Exception ex){Fail(ex.ToString());}
        };
        core.Navigate(origin+"index.html");
    }
    [STAThread] static void Main(string[] args) {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
#if TEST
        Application.Run(new Pacewise(args.Contains("--smoke")));
#else
        bool first;
        using(var guard=new Mutex(true,@"Local\Pacewise.Global.Desktop",out first)){
            if(!first){
                MessageBox.Show("Pacewise is already open. Switch to that window to continue your career.","Pacewise");
                return;
            }
            Application.Run(new Pacewise(false));
        }
#endif
    }
}



