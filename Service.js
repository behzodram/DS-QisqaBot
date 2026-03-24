var path = "/storage/emulated/0/DCIM/QisqaSavol.json";

function OnStart() {
    app.SetInForeground("OCR ON TERMUX", "Savol detection is active");

    setInterval(CheckFile, 2000); // har 2 soniyada tekshiradi
}

function CheckFile() {
    if (!app.FileExists(path)) return;

    var raw = app.ReadFile(path).trim();

    // JSON formatini tozalash
    if (!raw.startsWith("{")) raw = "{" + raw;
    if (!raw.endsWith("}")) raw = raw + "}";

    try {
        var obj = JSON.parse(raw);
        // app.ShowPopup( "USED IS TRUE" )
        // agar ishlatilgan bo'lsa skip
        if (obj.used === true) return;

        // OCR matni va savol + variantlar
        var ocrText = obj.ocr || "";
        var question = obj.ques || "";
        var A = obj.A || "";
        var B = obj.B || "";
        var C = obj.C || "";
        var D = obj.D || "";
        
        var ans = _calculate_( question );
        app.ShowPopup( matchAns( ans, A,B,C,D  ) );

        // Example: main.js ga faqat savolni yuborish
        if (question) app.SendMessage(question);
        
        // used flagni true qilish
        obj.used = true;

        // JSON faylni yangilash
        var updated = JSON.stringify(obj, null, 4);
        app.WriteFile(path, updated);
        
        
        // full_image va cropped_image ni o'chirish
        if (obj.full_image && app.FileExists(obj.full_image)) {
            app.DeleteFile(obj.full_image);
            app.ShowPopup("Full screenshot o'chirildi");
        }

        if (obj.cropped_image && app.FileExists(obj.cropped_image)) {
            app.DeleteFile(obj.cropped_image);
            app.ShowPopup("Cropped image o'chirildi");
        }

    } catch (e) {
        app.ShowPopup("JSON xato: " + e.message);
    }
}

function OnStop() {
    app.SetInBackground();
}

function matchAns( ans, A, B, C, D) {
// stringga o'tkazamiz (solishtirish uchun)
ans = String(ans).trim();

var matchKey = "";

// solishtirish
if (clean(A) === ans) matchKey = "A";
else if (clean(B) === ans) matchKey = "B";
else if (clean(C) === ans) matchKey = "C";
else if (clean(D) === ans) matchKey = "D";
else matchKey = "Not found";

return matchKey;
}
// variantlarni tozalash (faqat raqam qoldiramiz)
function clean(v) {
    return String(v).replace(/[^0-9\-\.]/g, "").trim();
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

