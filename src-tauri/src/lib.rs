use std::fs;
#[tauri::command] fn app_version()->String{env!("CARGO_PKG_VERSION").into()}
#[tauri::command] fn platform_tag()->String{std::env::consts::OS.into()}
#[tauri::command] fn read_text(p:String)->Result<String,String>{fs::read_to_string(&p).map_err(|e|e.to_string())}
#[tauri::command] fn write_text(p:String,d:String)->Result<(),String>{fs::write(&p,d).map_err(|e|e.to_string())}
pub fn run(){tauri::Builder::default()
 .invoke_handler(tauri::generate_handler![open_url,app_version,platform_tag,read_text,write_text])
 .run(tauri::generate_context!()).expect("run inkslide");}
#[tauri::command] fn open_url(url:String)->Result<(),String>{
 #[cfg(target_os="linux")] let _=std::process::Command::new("xdg-open").arg(&url).spawn();
 #[cfg(target_os="windows")] let _=std::process::Command::new("cmd").args(["/C","start","",&url]).spawn();
 Ok(())}
