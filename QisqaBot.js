// ==========================================
// DroidScript OCR Service Main App
// ==========================================

var svc;       // Service obyekti
var txtOCR;    // OCR natijasi TextView
var statusTxt; // Service status TextView

function OnStart() {
    app.SetDebugEnabled(true);
    app.GetPermission( "Storage", OnPermission )
    // Layout yaratish
    lay = app.CreateLayout("linear", "FillXY,VCenter");

    // App nomi
    txt = app.CreateText("OCR Service Monitor", 0.8, 0.1);
    txt.SetTextSize(18);
    txt.SetTextColor("#4CAF50");
    // txt.SetTextAlignment("Center");
    lay.AddChild(txt);

    // Service status
    statusTxt = app.CreateText("Service: Stopped", 0.8, 0.1);
    statusTxt.SetTextSize(14);
    // statusTxt.SetTextAlignment("Center");
    lay.AddChild(statusTxt);

    // Start Service button
    btnStart = app.CreateButton("Start OCR Service", 0.6, 0.1);
    btnStart.SetOnTouch(StartService);
    lay.AddChild(btnStart);

    // Stop Service button
    btnStop = app.CreateButton("Stop OCR Service", 0.6, 0.1);
    btnStop.SetOnTouch(StopService);
    btnStop.SetEnabled(false);
    lay.AddChild(btnStop);

    // OCR natijasi uchun TextView
    txtOCR = app.CreateText("", 0.9, 0.5);
    txtOCR.SetTextSize(16);
    // txtOCR.SetTextAlignment("Center");
    lay.AddChild(txtOCR);

    // Layoutni ekranga qo‘shish
    app.AddLayout(lay);
}

function OnPermission( path)  {  }
// -----------------------------
// Service start
function StartService() {
    if(svc) {
        app.ShowPopup("Service allaqachon ishga tushirilgan");
        return;
    }

    // Service bilan bog'lanish
    svc = app.CreateService("this", "this", OnServiceReady);
    svc.SetOnMessage(OnServiceMessage);

    // Service ni foreground qilish
    svc.SetInForeground("OCR Service", "JSON monitoring active");

    statusTxt.SetText("Service: Running");
    btnStart.SetEnabled(false);
    btnStop.SetEnabled(true);

    app.ShowPopup("Service ishga tushdi");
}

// -----------------------------
// Service stop
function StopService() {
    if(!svc) {
        app.ShowPopup("Service hali ishga tushirilmagan");
        return;
    }

    // Service ni to‘xtatish
    svc.Stop();
    svc = null;

    statusTxt.SetText("Service: Stopped");
    btnStart.SetEnabled(true);
    btnStop.SetEnabled(false);

    app.ShowPopup("Service o‘chirildi");
}

// -----------------------------
// Service tayyor
function OnServiceReady() {
    app.ShowPopup("Service tayyor");
}

// -----------------------------
// Service xabar olganda
function OnServiceMessage(msg) {
    txtOCR.SetText("OCR Result:\n" + msg);
    txtOCR.SetText( "OCR CALC: " + _calculate_( msg ) )
}

// -----------------------------
function OnStop() {
    app.Debug("App yopildi, lekin service ishlaydi");
}

function _calculate_(expr) {
    if (!expr) return null;

    let clean = expr
        .replace(/[^0-9+\-x/().]/g, "")
        .replace(/x/g, "*")
        .replace(/[*\/+\-]{2,}/g, "*"); // ketma-ket operatorni fix

    try {
        return Function("return " + clean)();
    } catch (e) {
        return "Error";
    }
}