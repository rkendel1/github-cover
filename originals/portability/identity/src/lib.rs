//! A thin wrapper written for the site. It gives a browser one function: hand over a manifest and a program, and the
//! original `app-manifest` crate (`crates/app-manifest/src/lib.rs`, unchanged) works out the identity.
use app_manifest::{canonical_manifest, sha256, Manifest};
use serde_json::json;

static mut OUT: Vec<u8> = Vec::new();

#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len.max(1));
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

/// # Safety
/// Both buffers come from `alloc` with exactly these lengths.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn identify(manifest: *mut u8, manifest_len: usize, wasm: *mut u8, wasm_len: usize) -> usize {
    let manifest = unsafe { Vec::from_raw_parts(manifest, manifest_len, manifest_len.max(1)) };
    let wasm = unsafe { Vec::from_raw_parts(wasm, wasm_len, wasm_len.max(1)) };
    let answer = match serde_json::from_slice::<Manifest>(&manifest) {
        Err(e) => json!({ "error": e.to_string() }),
        Ok(m) => match (m.application_id(&wasm), canonical_manifest(&m)) {
            (Ok(id), Ok(canonical)) => json!({
                "id": id.as_str(),
                "canonical": String::from_utf8_lossy(&canonical),
                "actual": sha256(&wasm),
                "declared": m.artifact.sha256,
            }),
            (Err(e), _) | (_, Err(e)) => json!({ "error": e }),
        },
    };
    let bytes = answer.to_string().into_bytes();
    let len = bytes.len();
    unsafe { *(&raw mut OUT) = bytes };
    len
}

#[unsafe(no_mangle)]
pub extern "C" fn answer() -> *const u8 {
    unsafe { (*(&raw const OUT)).as_ptr() }
}
