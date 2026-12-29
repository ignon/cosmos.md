import Note, { CASE_INSENSITIVE } from '../models/Note.js'
import DataLoader from 'dataloader'


const createDataloaders = ({ userId }) => {

  const getBacklinks = async (titles) => {
    const backlinkMap = {}
    
    // Keyed by lower case, since wikilinks match titles regardless of case
    const key = title => title.toLowerCase()

    titles.forEach(t =>
      backlinkMap[key(t)] = []
    )
      
    const backlinkNotes = await Note.find({
      $and: [
        { userId },
        { wikilinks: { $in: titles } }
      ]
    })//.select('title wikilinks -_id')
      .collation(CASE_INSENSITIVE)
      
    // console.log('TITLES', titles)
    // console.log('BACKLINK NOTES', backlinkNotes)
    backlinkNotes.forEach(note => {
      note.wikilinks.forEach(wikilink => {
        const backlinks = backlinkMap[key(wikilink)]
        if (backlinks && !backlinks.includes(note)) {
          backlinks.push(note)
        }
      })
    })

    const backlinks = titles.map(title => backlinkMap[key(title)]) 
    return backlinks
  }


  return {
    backlinks: new DataLoader(getBacklinks)
  }
}

export default createDataloaders