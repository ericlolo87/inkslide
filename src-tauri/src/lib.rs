use std::fs;
#[tauri::command] fn app_version()->String{env!("CARGO_PKG_VERSION").into()}
#[tauri::command] fn platform_tag()->String{std::env::consts::OS.into()}
#[tauri::command] fn read_text(p:String)->Result<String,String>{fs::read_to_string(&p).map_err(|e|e.to_string())}
#[tauri::command] fn write_text(p:String,d:String)->Result<(),String>{fs::write(&p,d).map_err(|e|e.to_string())}
pub fn run(){tauri::Builder::default()
 .invoke_handler(tauri::generate_handler![monitors,tele_open,tele_eval,tele_close,main_place,main_geom,open_url,app_version,platform_tag,read_text,write_text])
 .run(tauri::generate_context!()).expect("run inkslide");}
#[tauri::command] fn open_url(url:String)->Result<(),String>{
 #[cfg(target_os="linux")] let _=std::process::Command::new("xdg-open").arg(&url).spawn();
 #[cfg(target_os="windows")] let _=std::process::Command::new("cmd").args(["/C","start","",&url]).spawn();
 Ok(())}
#[tauri::command] fn monitors(app: tauri::AppHandle) -> Result<Vec<serde_json::Value>, String> {
    use tauri::Manager;
    let ms = app.available_monitors().map_err(|e| e.to_string())?;
    let pn = app.primary_monitor().ok().flatten().and_then(|m| m.name().cloned()).unwrap_or_default();
    Ok(ms.iter().map(|m| { let p=m.position(); let z=m.size();
        serde_json::json!({"name":m.name().cloned().unwrap_or_default(),"x":p.x,"y":p.y,"w":z.width,"h":z.height,"scale":m.scale_factor(),"primary":m.name().cloned().unwrap_or_default()==pn})
    }).collect())
}
#[tauri::command] fn tele_open(app: tauri::AppHandle, x:f64,y:f64,w:f64,h:f64, full:bool) -> Result<(),String> {
    use tauri::Manager;
    if let Some(win)=app.get_webview_window("tele"){ let _=win.close(); }
    let win=tauri::WebviewWindowBuilder::new(&app,"tele",tauri::WebviewUrl::App("tele.html".into()))
        .title("InkSlide 題詞").inner_size(w,h).position(x,y).build().map_err(|e|e.to_string())?;
    if full{ let _=win.set_fullscreen(true); }
    Ok(())
}
#[tauri::command] fn tele_eval(app: tauri::AppHandle, js:String)->Result<(),String>{
    use tauri::Manager;
    if let Some(w)=app.get_webview_window("tele"){ w.eval(&js).map_err(|e|e.to_string())?; }
    Ok(())
}
#[tauri::command] fn tele_close(app:tauri::AppHandle)->Result<(),String>{
    use tauri::Manager; if let Some(w)=app.get_webview_window("tele"){let _=w.close();} Ok(())
}
#[tauri::command] fn main_place(win:tauri::WebviewWindow,x:f64,y:f64,w:f64,h:f64,full:bool)->Result<(),String>{
    let _=win.set_fullscreen(false);
    win.set_position(tauri::LogicalPosition::new(x,y)).map_err(|e|e.to_string())?;
    win.set_size(tauri::LogicalSize::new(w,h)).map_err(|e|e.to_string())?;
    if full{win.set_fullscreen(true).map_err(|e|e.to_string())?;}
    Ok(())
}
#[tauri::command] fn main_geom(win:tauri::WebviewWindow)->Result<serde_json::Value,String>{
    let p=win.outer_position().map_err(|e|e.to_string())?;
    let z=win.inner_size().map_err(|e|e.to_string())?;
    let sc=win.scale_factor().map_err(|e|e.to_string())?;
    Ok(serde_json::json!({"x":p.x as f64/sc,"y":p.y as f64/sc,"w":z.width as f64/sc,"h":z.height as f64/sc,"full":win.is_fullscreen().unwrap_or(false)}))
}
