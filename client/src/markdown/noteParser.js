const parseNote = (note) => {
  let { title, zettelId, text } = note

  const tags = parseTags(text)
  const wikilinks = parseWikilinks(text)
  
  return {
    title,
    zettelId,
    tags,
    wikilinks,
    text,
  }
}

const matchGroupsGlobal = (text, regex, groupIndex) => {
  const output = []
  
  let matches = regex.exec(text)
  while (matches) {
    output.push(matches[groupIndex])
    matches = regex.exec(text)
  }

  return output
}

const sortAndRemoveDuplicates = (list) => {
  return list
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    .filter((item, pos, arr) => !pos || item?.toLowerCase() !== arr[pos - 1]?.toLowerCase())
}

const parseTags = (text) => {
  const tagRegex = /#([\w_-]+)/gi

  let tags = matchGroupsGlobal(text, tagRegex, 1)
  tags = sortAndRemoveDuplicates(tags)

  return tags
}

const parseWikilinks = (text) => {
  // Anything but brackets and pipes, so titles can contain spaces
  const wikilinkRegex = /\[\[([^[\]|]+)\]\]/g

  let wikilinkTitles = matchGroupsGlobal(text, wikilinkRegex, 1)
    .map(title => title.trim())
    .filter(Boolean)
  wikilinkTitles = sortAndRemoveDuplicates(wikilinkTitles)

  return wikilinkTitles
}

export default parseNote