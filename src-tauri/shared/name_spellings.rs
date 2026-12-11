use serde_json::Value;

pub fn validate_vault(vault: &Value) -> Result<(), String> {
    let spaces = vault.get("spaces").and_then(Value::as_array);
    for space in spaces
        .map(Vec::as_slice)
        .unwrap_or_else(|| std::slice::from_ref(vault))
    {
        let Some(value) = space.get("nameSpellings") else {
            continue;
        };
        let valid = value.as_str().is_some_and(|text| {
            text.encode_utf16().count() <= 4_000
                && text.lines().filter(|line| !line.trim().is_empty()).count() <= 50
                && !text
                    .chars()
                    .any(|character| character.is_control() && !matches!(character, '\n' | '\r'))
        });
        if !valid {
            return Err("Invalid Space name spellings. Nothing was saved.".into());
        }
    }
    Ok(())
}
