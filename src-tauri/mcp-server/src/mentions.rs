//! Derive directed references from the Space's automatic concept vocabulary.
//! These edges come from saved prose and are never written to the vault.
use super::{normalize_link_query, normalized_link_character, Note, Space};
use pulldown_cmark::{Event, Options, Parser, Tag, TagEnd};
use std::collections::{BTreeSet, HashMap, HashSet};

const COMMON_WORDS: &str = include_str!("../../shared/auto_link_stopwords.txt");

struct Phrase<'a> {
    folded: String,
    exact: Option<&'a str>,
    target: &'a str,
}

pub(super) struct Mentions<'a> {
    by_start: HashMap<String, Vec<Phrase<'a>>>,
}

impl<'a> Mentions<'a> {
    pub(super) fn new(space: &'a Space) -> Self {
        let notes: HashMap<&str, &Note> = space
            .notes
            .iter()
            .map(|note| (note.id.as_str(), note))
            .collect();
        let common: HashSet<_> = COMMON_WORDS.split_whitespace().collect();
        let declared: HashSet<_> = space
            .concepts
            .iter()
            .flat_map(|concept| {
                std::iter::once(&concept.label)
                    .chain(&concept.aliases)
                    .map(|phrase| normalize_link_query(phrase))
            })
            .collect();
        let mut by_start = HashMap::<String, Vec<Phrase<'a>>>::new();
        let mut add = |folded: String, exact: Option<&'a str>, target: &'a str| {
            if !folded.is_empty()
                && folded.chars().count() <= 300
                && folded != "untitled note"
                && !common.contains(folded.as_str())
            {
                by_start
                    .entry(start_key(&folded).into())
                    .or_default()
                    .push(Phrase {
                        folded,
                        exact,
                        target,
                    });
            }
        };
        for concept in space.concepts.iter().filter(|concept| concept.auto_link) {
            let targets: BTreeSet<_> = concept
                .note_ids
                .iter()
                .map(String::as_str)
                .filter(|id| notes.contains_key(id))
                .collect();
            let canonical = concept.canonical_note_id.as_deref().filter(|id| {
                targets.contains(id)
                    && normalize_link_query(&notes[id].title)
                        == normalize_link_query(&concept.label)
            });
            let Some(target) =
                canonical.or_else(|| targets.first().copied().filter(|_| targets.len() == 1))
            else {
                continue;
            };
            for label in std::iter::once(&concept.label).chain(&concept.aliases) {
                let phrase = label.trim();
                add(
                    normalize_link_query(phrase),
                    concept.match_case.unwrap_or(false).then_some(phrase),
                    target,
                );
            }
        }
        // MCP can create notes while the app is closed, before the renderer has
        // reconciled title/alias concepts. Honour any already-declared policy.
        for note in &space.notes {
            for label in std::iter::once(&note.title).chain(&note.aliases) {
                let phrase = label.trim();
                let folded = normalize_link_query(phrase);
                let usable = phrase.encode_utf16().count() >= 3
                    || (phrase.len() == 2
                        && phrase
                            .bytes()
                            .all(|byte| byte.is_ascii_uppercase() || byte.is_ascii_digit()));
                if usable && !declared.contains(&folded) {
                    add(folded, None, &note.id);
                }
            }
        }
        for phrases in by_start.values_mut() {
            phrases.sort_by_key(|phrase| std::cmp::Reverse(phrase.folded.len()));
        }
        Self { by_start }
    }

    pub(super) fn in_note(&self, note: &Note) -> BTreeSet<&'a str> {
        let mut targets = BTreeSet::new();
        if self.by_start.is_empty() || note.body.is_empty() {
            return targets;
        }
        let mut prose = String::new();
        let mut excluded = 0usize;
        let mut flush = |prose: &mut String| {
            if !prose.is_empty() {
                self.scan(prose, &note.id, &mut targets);
                prose.clear();
            }
        };
        let options = Options::ENABLE_TABLES
            | Options::ENABLE_STRIKETHROUGH
            | Options::ENABLE_YAML_STYLE_METADATA_BLOCKS;
        for event in Parser::new_ext(&note.body, options) {
            match event {
                Event::Start(_) if excluded > 0 => excluded += 1,
                Event::End(_) if excluded > 0 => excluded -= 1,
                _ if excluded > 0 => {}
                Event::Start(
                    Tag::CodeBlock(_)
                    | Tag::Link { .. }
                    | Tag::Image { .. }
                    | Tag::MetadataBlock(_),
                ) => {
                    flush(&mut prose);
                    excluded = 1;
                }
                Event::Text(text) => prose.push_str(&text),
                Event::SoftBreak | Event::HardBreak => prose.push(' '),
                Event::Code(_)
                | Event::Html(_)
                | Event::InlineHtml(_)
                | Event::Rule
                | Event::End(
                    TagEnd::Paragraph | TagEnd::Heading(_) | TagEnd::Item | TagEnd::TableCell,
                ) => flush(&mut prose),
                _ => {}
            }
        }
        flush(&mut prose);
        targets
    }

    fn scan(&self, prose: &str, origin: &str, targets: &mut BTreeSet<&'a str>) {
        let (folded, offsets) = fold_with_offsets(prose);
        let mut index = 0;
        while index < folded.len() {
            let rest = &folded[index..];
            if let Some(end) = rest.strip_prefix("[[").and_then(|link| link.find("]]")) {
                index += end + 4;
                continue;
            }
            if ["https://", "http://", "mailto:"]
                .iter()
                .any(|prefix| rest.starts_with(prefix))
            {
                index += rest.find(' ').unwrap_or(rest.len());
                continue;
            }
            let start = start_key(rest);
            let before = folded[..index].chars().next_back();
            let mut winner = None::<(usize, &str)>;
            let mut ambiguous = false;
            for phrase in self.by_start.get(start).into_iter().flatten() {
                let length = phrase.folded.len();
                if winner.is_some_and(|(best, _)| length < best) {
                    break;
                }
                if !rest.starts_with(&phrase.folded)
                    || (phrase.folded.starts_with(is_word) && before.is_some_and(is_word))
                    || (phrase.folded.ends_with(is_word) && rest[length..].starts_with(is_word))
                    || phrase.exact.is_some_and(|exact| {
                        prose.get(offsets[index]..offsets[index + length]) != Some(exact)
                    })
                {
                    continue;
                }
                if let Some((_, target)) = winner {
                    ambiguous |= target != phrase.target;
                } else {
                    winner = Some((length, phrase.target));
                }
            }
            if let Some((length, target)) = winner {
                if !ambiguous && target != origin {
                    targets.insert(target);
                }
                index += length;
            } else {
                index += start.len();
            }
        }
    }
}

fn is_word(character: char) -> bool {
    character.is_alphanumeric() || character == '_'
}

fn start_key(text: &str) -> &str {
    let first = text.chars().next().expect("a phrase or remaining prose");
    if is_word(first) {
        &text[..text
            .find(|character| !is_word(character))
            .unwrap_or(text.len())]
    } else {
        &text[..first.len_utf8()]
    }
}

fn fold_with_offsets(text: &str) -> (String, Vec<usize>) {
    let mut folded = String::with_capacity(text.len());
    let mut offsets = Vec::with_capacity(text.len() + 1);
    for (index, character) in text.char_indices() {
        if character.is_whitespace() {
            if !folded.ends_with(' ') {
                folded.push(' ');
                offsets.push(index);
            }
            continue;
        }
        for character in normalized_link_character(character).to_lowercase() {
            folded.push(character);
            offsets.extend(std::iter::repeat_n(index, character.len_utf8()));
        }
    }
    offsets.push(text.len());
    (folded, offsets)
}
