#!/usr/bin/env python3
"""Turn the Book of Mormon film's own source list into src/data/filmSources.json.

Usage: python3 scripts/build_film_sources.py path/to/04-Whole-Book/sources_list.py
Numbers in the maps below are the numbers in the film's SOURCES-AND-REFERENCES-v3.md.
"""
import importlib.util, json, pathlib, re, sys

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('film_sources', sys.argv[1])
film = importlib.util.module_from_spec(spec); spec.loader.exec_module(film)
rows = {n: r for n, r in enumerate((r for _, group in film.G for r in group), 1)}

span = lambda a, b: list(range(a, b + 1))
GROUPS = [
    ('scripture', 'Scripture and first printings', span(1, 9) + [125, 126, 153, 164, 165, 166]),
    ('old-pages', 'Old books, papers and letters', span(10, 30) + [111, 112, 113, 114, 116, 117, 128, 154, 158, 167, 168, 169, 173]),
    ('jsp', 'Joseph Smith Papers', span(31, 39) + [115] + span(118, 124) + [155, 156, 157, 163, 171, 172]),
    ('church', 'The church in its own words', span(40, 65) + [127] + span(129, 139) + [159, 160, 177]),
    ('replies', 'Believers’ replies and research', span(66, 77) + [142, 143] + span(145, 149) + [161, 175]),
    ('scholars', 'Historians, Egyptologists and reporters', span(78, 85) + [140, 141, 144, 150, 151, 152, 162, 170, 174, 176]),
    ('science', 'Science', span(86, 107)),
    ('data', 'Data', span(108, 110)),
]
IA = 'https://archive.org/details/'
JSP = 'https://www.josephsmithpapers.org/paper-summary/'
CH = 'https://www.churchofjesuschrist.org/study/'
# Links the film's list left out. Each one was opened and its title matched.
LINKS = {
    23: IA + 'ViewOfTheHebrews1823EthanSmith',
    27: IA + 'bim_eighteenth-century_the-conquest-of-canaan-_dwight-timothy_1785',
    28: IA + 'gleaningsbyway00clarrich',
    116: IA + 'williamsmithonmo00smit',
    133: CH + 'manual/teachings-joseph-smith/chapter-36',
    155: JSP + 'letter-to-newel-k-elizabeth-ann-smith-and-sarah-ann-whitney-18-august-1842/1',
    156: JSP + 'printers-manuscript-of-the-book-of-mormon-circa-august-1829-circa-january-1830/23',
    157: JSP + 'book-of-abraham-manuscript-circa-july-circa-november-1835-a-abraham-14-26/1',
    159: CH + 'history/topics/masonry',
    160: CH + 'history/saints-v1/40-united-in-an-everlasting-covenant',
    163: JSP + 'revelation-april-1829-b-dc-8/1',
    166: CH + 'scriptures/bd/sabaoth',
    169: JSP + 'general-smiths-views-of-the-powers-and-policy-of-the-government-of-the-united-states-circa-26-january-7-february-1844/1',
    171: JSP + 'notice-11-may-1842/1',
}
# What was opened, where it was not the whole work (LITERATURE-SEARCH.md, FINDINGS-LANGUAGES.md, SOURCES.md).
SUMMARY = 'Read in summary (abstract)'
NOTES = {n: SUMMARY for n in (69, 86, 87, 90, 91, 92, 93, 94, 95, 99)}
NOTES[83] = 'Read as quoted on other pages'
NOTES[85] = 'Read in a published copy'

# Works credited on screen (CREDITS-ON-SCREEN.md) that the film's numbered list left out.
# Titles and links were matched at the publisher, Crossref or the archive; a row with no link is worded as the film credits it.
BYUS = 'https://byustudies.byu.edu/article/'
DOI = 'https://doi.org/'
ON_SCREEN = {
    'scripture': [
        ('Joseph Smith', 'The Book of Mormon, 1840 edition', 'Nauvoo, 1840', IA + 'the-book-of-mormon-1840-nauvoo-edition'),
        (None, 'The Book of Mormon, 1837 edition', 'Kirtland, 1837', None),
        (None, 'Leningrad Codex, the Hebrew Bible', 'manuscript, about 1008', None),
        (None, 'Septuagint, the old Greek translation of the Bible', 'used for Isaiah', None),
        (None, 'Hebrew Bible in English', 'Jewish Publication Society, 1985', None),
        (None, 'Modern Bibles compared at Isaiah 13', 'NIV, ESV, Christian Standard and New King James', None),
    ],
    'old-pages': [
        ('David Whitmer', 'An Address to All Believers in Christ', '1887', IA + 'addresstoallbeli00whit'),
        ('Charles Anthon', 'Letter to E. D. Howe, 17 February 1834', 'in Mormonism Unvailed, pages 270 to 272, 1834', IA + 'mormonismunvaile00howe'),
        ('Helen Mar Kimball Whitney', 'Letter to her children', '30 March 1881', None),
        (None, 'Wayne Sentinel', 'Palmyra, New York, 16 February and 11 October 1825', None),
        (None, 'Painesville Telegraph', 'Painesville, Ohio, 21 December 1832', None),
        ('John C. Bennett', 'Letter printed in the Sangamo Journal', '19 August 1842', None),
        ('John Wesley', 'Explanatory Notes upon the Old Testament, on Isaiah 2:16', '1765', None),
        ('Francis Brown, S. R. Driver and Charles A. Briggs', 'A Hebrew and English Lexicon of the Old Testament', '1906', IA + 'hebrewenglishlex00browuoft'),
        ('Jean-François Champollion', 'Lettre à M. Dacier', 'Paris, 1822', IA + 'bnf-bpt6k1040333p'),
        (None, 'Rosetta Stone', 'British Museum, 196 BC', None),
        (None, 'Babylonian Chronicle', 'British Museum 21946', None),
        ('David H. Burr', 'Map of the State of New-York', '1832', None),
        ('Laurie & Whittle, after D\'Anville and Niebuhr', 'Map of Arabia', 'Library of Congress, 1794', None),
    ],
    'jsp': [
        (None, 'Letter to Oliver Cowdery, 22 October 1829', 'The Joseph Smith Papers, 1829', JSP + 'letter-to-oliver-cowdery-22-october-1829/1'),
        (None, 'Revelation, March 1829 (Doctrine and Covenants 5)', 'The Joseph Smith Papers, 1829', JSP + 'revelation-march-1829-dc-5/1'),
        (None, 'Journal, 18 December 1833', 'The Joseph Smith Papers, Journal, 1832 to 1834', JSP + 'journal-1832-1834/1'),
        (None, 'Notebook of copied Egyptian characters ("Valuable Discovery")', 'The Joseph Smith Papers, 1835', JSP + 'notebook-of-copied-egyptian-characters-circa-early-july-1835/1'),
        (None, 'Stephen Burnett to Lyman Johnson, 15 April 1838', 'The Joseph Smith Papers, Letterbook 2, page 64', JSP + 'letterbook-2/69'),
        (None, 'Journal and history draft, 4 May 1842', 'The Joseph Smith Papers, 1842', JSP + 'journal-december-1841-december-1842/1'),
        ('William Clayton', 'Journal, 1 May 1843, on the Kinderhook plates', 'The Joseph Smith Papers, 1843', None),
    ],
    'church': [
        (film.LDS, 'Book of Mormon Geography', 'Gospel Topics, 2019', CH + 'manual/gospel-topics/book-of-mormon-geography'),
        (film.LDS, 'Elijah Able', 'Church History Topics', CH + 'history/topics/elijah-able'),
        (film.LDS, 'Slavery and Abolition', 'Church History Topics', CH + 'history/topics/slavery-and-abolition'),
        (film.LDS, 'Restoration of the Melchizedek Priesthood', 'Church History Topics', CH + 'history/topics/restoration-of-the-melchizedek-priesthood'),
        (film.LDS, 'Lectures on Theology ("Lectures on Faith")', 'Church History Topics', None),
        (film.LDS, 'Age of the Earth', 'Topics and Questions', None),
        (film.LDS, 'Video on the translation of the Book of Mormon', '2020', None),
        (None, '"A Treasured Testament"', 'Ensign, July 1993', CH + 'ensign/1993/07/a-treasured-testament'),
        (None, '"Joseph the Seer"', 'Ensign, October 2015', CH + 'ensign/2015/10/joseph-the-seer'),
        (None, 'The 1842 letter credited to Joseph Smith', 'Church News, 26 August 2000', None),
        ('Joseph Smith', 'On the Book of Mormon as the keystone, 1841', 'History of the Church 4:461', None),
    ],
    'replies': [
        ('John W. Welch', '"Timing the Translation of the Book of Mormon"', 'BYU Studies 57:4, 2018', BYUS + 'timing-the-translation-of-the-book-of-mormon-days-and-hours-never-to-be-forgotten'),
        ('John W. Welch', 'On Melchizedek in Alma 13', '1990', None),
        ('John L. Hilton', '"On Verifying Wordprint Studies: Book of Mormon Authorship"', 'BYU Studies, 1990', BYUS + 'on-verifying-wordprint-studies-book-of-mormon-authorship'),
        ('Paul J. Fields, G. Bruce Schaalje and Matthew Roper', 'On computer studies of who wrote the Book of Mormon', '2011', None),
        ('Michael D. Rhodes', '"A Translation and Commentary of the Joseph Smith Hypocephalus"', 'BYU Studies 17, 1977', BYUS + 'a-translation-and-commentary-of-the-joseph-smith-hypocephalus'),
        ('Michael D. Rhodes', '"The Joseph Smith Hypocephalus... Seventeen Years Later"', '1994', None),
        ('Stephen O. Smoot and John Gee', '"The Idolatrous Priest (Facsimile 1, Figure 3)"', 'BYU Studies, 2022', BYUS + 'the-idolatrous-priest-facsimile-1-figure-3'),
        ('Scripture Central', '"All the Ships of the Sea"', 'scripturecentral.org', None),
        ('George Reynolds', 'Commentary on 2 Nephi 10', '1899', None),
    ],
    'scholars': [
        ('B. H. Roberts', 'Studies of the Book of Mormon', 'written 1922, printed 1985', IA + 'studiesofbookofm00bhro'),
        ('David P. Wright', 'On Alma 13 and Hebrews 7', 'in New Approaches to the Book of Mormon, 1993', None),
        ('Robert K. Ritner', 'The Joseph Smith Egyptian Papyri', 'a complete edition of the papyri', None),
        ('German Archaeological Institute', 'The altars in Yemen that name the tribe N H M', 'altar re-created in the film', None),
    ],
    'science': [
        ('Arnold and Libby', '"Age Determinations by Radiocarbon Content"', 'Science 110, 1949', DOI + '10.1126/science.110.2869.678'),
        ('Sanger and others', '"DNA sequencing with chain-terminating inhibitors"', 'PNAS 74, 1977', DOI + '10.1073/pnas.74.12.5463'),
        ('Behar and others', '"Counting the Founders"', 'PLoS ONE 3, 2008', DOI + '10.1371/journal.pone.0002062'),
        ('Pigati and others', '"Independent age estimates resolve the controversy of ancient human footprints at White Sands"', 'Science 382, 2023', DOI + '10.1126/science.adh5007'),
        ('Holliday and others', '"Paleolake geochronology supports Last Glacial Maximum (LGM) age for human tracks at White Sands, New Mexico"', 'Science Advances 11, 2025', DOI + '10.1126/sciadv.adv4951'),
        ('Jablonski and Chaplin', '"Human skin pigmentation as an adaptation to UV radiation"', 'PNAS 107, 2010', DOI + '10.1073/pnas.0914628107'),
        ('Philip de Barros', '"Bassar", on a traditional iron-making centre in West Africa', 'Africa 56, 1986', DOI + '10.1017/s0001972000041553'),
        ('Aldenderfer and others', '"Four-thousand-year-old gold artifacts from the Lake Titicaca basin, southern Peru"', 'PNAS 105, 2008', DOI + '10.1073/pnas.0710937105'),
        ('Simmons and Shugar', 'Archaeometallurgy in Mesoamerica', '2013', DOI + '10.5876/9781607322009.c01'),
        ('Dorothy Hosler', '"West Mexican Metallurgy: Revisited and Revised"', 'Journal of World Prehistory 22, 2009', DOI + '10.1007/s10963-009-9021-7'),
        ('Wallace', 'On the Norse camp in Newfoundland', '2003', None),
        ('Starley and Cubitt', 'On the battlefield of Towton', '2014', None),
        (None, 'Report on the battle of Towton', 'Archaeology magazine, 2011', None),
        ('Torres Montes and others', 'On lime plaster at Teotihuacan', '2004', None),
        ('National Park Service', 'Little barley (Hordeum pusillum)', 'nps.gov', None),
    ],
    'data': [
        ('Duane Johnson', 'Full texts of old books', 'book collection on github.com', None),
    ],
}

def curl(text):
    text = re.sub(r'(^|[\s("])\'', r'\1‘', text).replace("'", '’')
    return re.sub(r'(^|[\s(])"', r'\1“', text).replace('"', '”')

used = [n for _, _, ns in GROUPS for n in ns]
assert sorted(used) == sorted(rows), set(rows) ^ set(used)
out, i = [], 0
for key, title, ns in GROUPS:
    items = []
    for n in ns:
        author, name, pub, date, link, _ = rows[n]
        i += 1
        same = date in pub or date in name
        item = {'n': i, 'author': author, 'title': name, 'where': ', '.join(x for x in (pub, None if same else date) if x),
                'url': link or LINKS.get(n), 'note': NOTES.get(n)}
        items.append({k: curl(v) if k in ('author', 'title', 'where') else v for k, v in item.items() if v})
    for author, name, where, link in ON_SCREEN.get(key, []):
        i += 1
        item = {'n': i, 'author': author, 'title': name, 'where': where, 'url': link, 'note': SUMMARY if author == 'Dorothy Hosler' else None}
        items.append({k: curl(v) if k in ('author', 'title', 'where') else v for k, v in item.items() if v})
    out.append({'key': key, 'title': title, 'items': items})
dest = pathlib.Path(__file__).resolve().parent.parent / 'src/data/filmSources.json'
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
print(i, 'sources,', sum('url' in x for g in out for x in g['items']), 'with links')
