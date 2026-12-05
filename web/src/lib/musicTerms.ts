// Music terms MIB explains where they appear in a brief (the request both
// systems were given): genres, instruments, forms, voices and rhythms, each
// with a short explanation in plain words and a link for more. Keys ("D minor"),
// time signatures ("7/8") and tempos ("124 BPM") are recognised by pattern.
//
// To add a term: give it the words it is found by (any case; a space also
// matches a hyphen), a short explanation, what a judge should listen for in
// the song, and the Wikipedia article (the part after /wiki/). Where it helps,
// add a picture and a short sound from Wikimedia Commons, with the credit its
// licence asks for; for audio also its folder (the first one and two hex
// characters of the MD5 of the file name, spaces as underscores), so the MP3
// copy Commons makes can be used. Only files whose licence allows reuse.

import type { Demo } from '#lib/demoSound.ts';

export interface MusicTerm {
	/** Shown as the card's heading. */
	title: string;
	/** What it is, in one to three plain sentences. */
	text: string;
	/** What a judge should hear in a song that gets it right. */
	listen?: string;
	/** Wikipedia article title, as in its address (Pedal_steel_guitar). */
	wiki: string;
	/** A picture from Wikimedia Commons, where one helps. */
	image?: CommonsFile;
	/** A short sound example from Wikimedia Commons. */
	audio?: CommonsFile;
	/** Or one made in the browser (tempos, time signatures, keys), with its button label. */
	demo?: Demo & { label: string };
}

/** A file on Wikimedia Commons, with the credit its licence asks for. */
export interface CommonsFile {
	/** File name as on Commons, without "File:" (Accordion_sample.ogg). */
	file: string;
	/** Its folder under upload.wikimedia.org (a/ab), for the MP3 copy Commons makes of audio. */
	path?: string;
	/** Author and licence, as shown under the card. */
	credit: string;
}

const commons = (file: string) => encodeURIComponent(file.replace(/ /g, '_'));
/** A picture scaled by Commons to the given width. */
export const imageUrl = (f: CommonsFile, width = 240) => `https://commons.wikimedia.org/wiki/Special:FilePath/${commons(f.file)}?width=${width}`;
/** Sources for a sound: Commons' MP3 copy first (Safari cannot play every Ogg), then the original. */
export const audioUrls = (f: CommonsFile) => [
	...(f.path && !/\.mp3$/i.test(f.file) ? [`https://upload.wikimedia.org/wikipedia/commons/transcoded/${f.path}/${commons(f.file)}/${commons(f.file)}.mp3`] : []),
	`https://commons.wikimedia.org/wiki/Special:FilePath/${commons(f.file)}`
];
export const filePage = (f: CommonsFile) => `https://commons.wikimedia.org/wiki/File:${commons(f.file)}`;

type Entry = MusicTerm & { words: string[] };

const TERMS: Entry[] = [
	// ── Classical forms, voices and expression ──
	{ words: ['string quartet'], title: 'String quartet', wiki: 'String_quartet', text: 'Four string players: two violins, a viola and a cello. Also the name of a piece written for them, usually in three or four movements.', listen: 'Only four bowed string lines, no piano, drums or synths. You should be able to pick out the high violin, the middle viola and the deep cello, each playing its own part.', image: { file: 'Fitzwilliam_Quartet.jpg', credit: 'Surreybirder, CC BY 3.0' }, audio: { file: 'Haydn_StringQuartetInDMajorOp.64_JosephHaydn-StringQuartetInDOp.645H363Lark-04-FinaleVivace.ogg', path: '4/4d', credit: 'Musopen String Quartet, public domain' } },
	{ words: ['movement'], title: 'Movement', wiki: 'Movement_(music)', text: 'A self-contained section of a longer classical work, like a chapter of a book. Movements usually contrast in tempo and mood, and there is often a pause between them.', listen: 'One piece that develops a mood over several minutes, with a clear opening theme that comes back changed, not a pop song with verses and a chorus.' },
	{ words: ['romantic era'], title: 'Romantic era', wiki: 'Romantic_music', text: 'Western classical music from about 1820 to 1900 (Schubert, Chopin, Brahms, Tchaikovsky): big emotions, rich chromatic harmony, sweeping melodies and wide contrasts of loud and soft.', listen: 'Big, sweeping melodies, rich and sometimes tense harmony, and real swings between soft and loud. It should sound like 19th-century concert music, not film or pop strings.' },
	{ words: ['dynamics'], title: 'Dynamics', wiki: 'Dynamics_(music)', text: 'How loud or soft the music is, and how that changes: from a whisper (pianissimo) to full force (fortissimo), with gradual swells and sudden contrasts.', listen: 'Real changes in volume: quiet passages that draw you in, swells, and loud climaxes. A performance at one flat level is missing it.', audio: { file: 'Smetana_Bartered_Bride_overture,_bars_30-36.wav', path: '1/19', credit: 'Smetana, The Bartered Bride, public domain' } },
	{ words: ['art song'], title: 'Art song', wiki: 'Art_song', text: 'A poem set to music for a trained solo voice, usually with piano, where the music follows the meaning of each line closely. Schubert’s Lieder are classic examples.', listen: 'One trained voice and piano as equal partners. The piano should paint the words, and every word should be clear and sung with care.', audio: { file: 'PDP-CH_-_Helge_Rosvaenge,_Tenor_-_Gerald_Moore,_Pianoforte_-_Der_Feuerreiter_-_Hugo_Wolf_Society_-_Hmv-db3321-2ra2193.flac', path: 'a/ae', credit: 'Helge Rosvaenge and Gerald Moore (1937), public domain' } },
	{ words: ['contemporary classical'], title: 'Contemporary classical', wiki: 'Contemporary_classical_music', text: 'Classical concert music written today or in the recent past. It can range from tonal and lyrical to experimental, and often avoids the regular verse–chorus shapes of pop.', listen: 'Concert instruments and voices with modern harmony and freer form. No drum kit or pop chorus.' },
	{ words: ['mezzo-soprano'], title: 'Mezzo-soprano', wiki: 'Mezzo-soprano', text: 'The classical female voice between soprano and contralto: a little lower and often warmer than a soprano.', listen: 'A trained classical female voice, rich in the middle range, not a pop belt and not the very high soprano sound.' },
	{ words: ['stanza', 'stanzas'], title: 'Stanza', wiki: 'Stanza', text: 'A group of lines in a poem or lyric, set apart like a paragraph. In songs, a verse is usually one stanza.', listen: 'Does the music follow the lyric’s stanzas, with a clear break or new phrase where each one begins?' },
	{ words: ['satb'], title: 'SATB', wiki: 'SATB', text: 'Soprano, alto, tenor and bass: the four standard parts of a choir, from highest to lowest voice.', listen: 'Four distinct vocal parts, from high women’s voices down to low men’s voices, all clearly audible.' },
	{ words: ['chamber choir'], title: 'Chamber choir', wiki: 'Chamber_choir', text: 'A small choir, often a dozen to a few dozen singers, so each part is clear and the blend is intimate.', listen: 'A small, clear choir sound where you can still hear the separate parts, not a huge wash of voices and not a single singer.' },
	{ words: ['unaccompanied', 'a cappella'], title: 'A cappella', wiki: 'A_cappella', text: 'Voices alone, with no instruments. Any rhythm or harmony has to come from the singers themselves.', listen: 'Nothing but voices. Any instrument, drum or synth, however quiet, breaks the request.' },
	{ words: ['unison'], title: 'Unison', wiki: 'Unison', text: 'Everyone sings or plays the same melody on the same notes at once, so it sounds like one strong line.', listen: 'Everyone on the same melody at once, sounding like one strong line rather than chords.' },
	{ words: ['octaves'], title: 'Octave', wiki: 'Octave', text: 'The same note at double or half the pitch. When men and women sing “the same” tune together, they are usually singing it in octaves.', listen: 'The same tune sung high and low at once: a fuller sound that is still a single melody.' },
	{ words: ['four-part harmony'], title: 'Four-part harmony', wiki: 'Four-part_harmony', text: 'Four voices each singing their own line, which together form full chords, as in a hymn.', listen: 'Full, hymn-like chords from four voices moving together, each part singing a different note.' },
	{ words: ['legato'], title: 'Legato', wiki: 'Legato', text: 'Notes sung or played smoothly connected, with no gaps between them: the opposite of short, detached (staccato) notes.', listen: 'Smooth, connected lines with no gaps or choppy accents between the notes.', audio: { file: 'Bassoon-technical-articulations.ogg', path: 'f/f4', credit: 'Wikimedia Commons, GFDL 1.2' } },
	{ words: ['waltz'], title: 'Waltz', wiki: 'Waltz', text: 'A dance in three beats to the bar, with a strong first beat: ONE-two-three, ONE-two-three.', listen: 'A clear ONE-two-three pulse you could dance to, with the first beat leaning stronger. If you can count it in four, it is not a waltz.' },
	{ words: ['prepared piano'], title: 'Prepared piano', wiki: 'Prepared_piano', text: 'A piano with objects such as screws, rubber or paper placed on or between its strings, so it sounds like percussion or bells. Made famous by John Cage.', listen: 'A piano that sounds odd on purpose: thuds, buzzes, metallic pings and muted notes, more like percussion or bells than a normal piano.', image: { file: 'Prepared_piano_board_Neumann.jpg', credit: 'Susanna Bolle / Non-Event, CC BY-SA 2.0' } },
	{ words: ['musical-theatre', 'musical theatre', 'musical theater'], title: 'Musical theatre', wiki: 'Musical_theatre', text: 'Stage shows that tell a story through songs, spoken dialogue and dance. Songs are sung in character and move the story on.', listen: 'Clear, theatrical singing that acts the words and tells a story, with a stage-show arrangement rather than a pop production.' },
	{ words: ['pit orchestra'], title: 'Pit orchestra', wiki: 'Orchestra_pit', text: 'The orchestra that accompanies a stage show, seated in a pit in front of the stage. For musicals it is often small: piano, a few strings, winds and drums.', listen: 'A small live band of acoustic instruments (piano, strings, winds, light drums) behind the singers, as in a theatre, not synths or a beat.', image: { file: 'New_York_State_Theater_by_David_Shankbone.jpg', credit: 'David Shankbone, CC BY 2.5' } },
	{ words: ['duet'], title: 'Duet', wiki: 'Duet', text: 'A piece for two performers. In a vocal duet the two singers trade lines and also sing together, often in harmony.', listen: 'Two distinct singers, ideally contrasting voices, who take turns and then sing together.' },

	// ── Song form ──
	{ words: ['pre-chorus'], title: 'Pre-chorus', wiki: 'Song_structure', text: 'A short section between a verse and the chorus that builds tension, so the chorus feels like a release.', listen: 'A short section after the verse where the energy climbs, so the chorus lands as a release.' },
	{ words: ['bridge'], title: 'Bridge', wiki: 'Bridge_(music)', text: 'A contrasting section, usually after the second chorus, with new chords or melody, that leads back to the last chorus.', listen: 'Something new near the end: different chords or melody that refresh the song before the last chorus.' },
	{ words: ['hook'], title: 'Hook', wiki: 'Hook_(music)', text: 'The short, catchy phrase that sticks in your head, often the title line of the chorus.', listen: 'A short, memorable phrase that comes back and is easy to hum after one listen.' },
	{ words: ['call and response'], title: 'Call and response', wiki: 'Call_and_response_(music)', text: 'One voice or instrument plays a phrase and another answers it. Central to African and African-American music, gospel, blues and salsa.', listen: 'A lead phrase answered by a different voice or group, back and forth.', audio: { file: 'Gabrieli_Canzon_Septimi_Toni_02.wav', path: '1/1a', credit: 'Gabrieli, Canzon septimi toni, public domain' } },
	{ words: ['breakdown'], title: 'Breakdown', wiki: 'Breakdown_(music)', text: 'A section where most of the instruments drop out or the rhythm is stripped back, before the music builds again. In metalcore, a slow, heavy, chugging section.', listen: 'A moment where the music strips back or, in metal, drops into a slow, heavy, chugging groove, then builds again.' },
	{ words: ['dubstep-style drop'], title: 'Drop', wiki: 'Drop_(music)', text: 'The moment in electronic dance music when the beat and bass hit after a build-up. A dubstep drop is a heavy, wobbling bass section.', listen: 'A build-up of tension that releases into the full beat and a heavy, wobbling bass.' },
	{ words: ['twelve-bar blues', '12-bar blues'], title: 'Twelve-bar blues', wiki: 'Twelve-bar_blues', text: 'The classic blues chord pattern: twelve bars that move between three chords (I, IV and V), then repeat for the next verse.', listen: 'A verse that cycles through the three blues chords over twelve bars and then starts again.', audio: { file: 'Twelve_bar_boogie-woogie_blues_in_C.mid', path: 'd/da', credit: 'Hyacinth, public domain' } },
	{ words: ['aab lyric pattern', 'aab'], title: 'AAB pattern', wiki: 'Twelve-bar_blues', text: 'The blues verse form: a line is sung (A), sung again (A), then answered by a rhyming line (B), one line per four bars.', listen: 'Each verse sings its first line twice, then answers it with a rhyming third line.' },

	// ── Rhythm and feel ──
	{ words: ['syncopated', 'syncopation'], title: 'Syncopation', wiki: 'Syncopation', text: 'Accents that land between or ahead of the main beats, which makes a rhythm feel off-balance, springy or funky.', listen: 'Accents that land off the main beat, so the rhythm feels springy and makes you move.', audio: { file: 'Handel_Hornpipe_from_Water_Music.wav', path: '9/9a', credit: 'Handel, Water Music, public domain' } },
	{ words: ['shuffle'], title: 'Shuffle', wiki: 'Shuffle_note', text: 'A rolling, lilting rhythm where each beat is split long-short (da-ba da-ba), common in blues, country and boogie.', listen: 'A rolling da-ba da-ba rhythm with a long-short swing, not straight, even notes.', audio: { file: 'Compound_quadruple_drum_pattern.mid', path: '0/03', credit: 'Hyacinth, public domain' } },
	{ words: ['medium swing', 'swing'], title: 'Swing', wiki: 'Swing_(jazz_performance_style)', text: 'The lilting jazz feel where pairs of eighth notes are played long-short instead of evenly, giving the music forward motion.', listen: 'Long-short eighth notes and a relaxed, forward-leaning groove. Stiff, even rhythms miss it.' },
	{ words: ['half time', 'half-time'], title: 'Half time', wiki: 'Half-time_(music)', text: 'The drums play as if the tempo were halved (the snare on beat 3 instead of 2 and 4), so it feels slower and heavier while the tempo stays the same.', listen: 'A groove that feels half as fast as the tempo, with the snare on beat 3: heavy and spacious.', audio: { file: 'Half_time_rock_pattern.mid', path: '1/18', credit: 'Hyacinth, public domain' } },
	{ words: ['four-on-the-floor'], title: 'Four on the floor', wiki: 'Four_on_the_floor_(music)', text: 'A steady kick drum on every beat of a 4/4 bar: the pulse of disco and house.', listen: 'A steady kick drum on every beat: boom, boom, boom, boom.', audio: { file: '909_house_pattern.ogg', path: '4/4f', credit: 'Christian Carville, CC BY-SA 4.0' } },
	{ words: ['behind the beat'], title: 'Behind the beat', wiki: 'Groove_(music)', text: 'Playing a hair late against the pulse, which gives a relaxed, laid-back feel. Typical of neo-soul and some hip-hop.', listen: 'Drums and voice sitting a touch late and relaxed, not rushing or stiffly on the grid.' },
	{ words: ['aksak'], title: 'Aksak', wiki: 'Aksak', text: 'Turkish for “limping”: rhythms that mix groups of two and three beats, such as 2+2+2+3 in a nine-beat bar, so the pulse feels lopsided but danceable.', listen: 'A limping pulse of uneven groups (twos and threes) that still feels steady and danceable.' },
	{ words: ['son clave', 'clave'], title: 'Son clave', wiki: 'Clave_(rhythm)', text: 'The five-stroke rhythm pattern at the heart of Cuban music and salsa, over two bars. In 2-3 clave, the bar with two strokes comes first.', listen: 'Everything locks to one five-stroke, two-bar pattern. Piano and percussion should fit around it, not fight it.', image: { file: 'Playingclaves.jpg', credit: 'Freddythehat, public domain' }, audio: { file: 'Son_clave.ogg', path: '8/8d', credit: 'Cjb, public domain' } },
	{ words: ['dembow'], title: 'Dembow', wiki: 'Dembow', text: 'The boom-ch-boom-chick drum pattern under reggaeton, which came from Jamaican dancehall by way of Panama and Puerto Rico.', listen: 'The boom-ch-boom-chick reggaeton drum pattern running all the way through.', audio: { file: 'Dembow_Perreo,_Classic_Dembow,_and_Rich_Dembow_Beats.ogg', path: '2/25', credit: 'DivaKnockouts, CC BY-SA 3.0' } },
	{ words: ['breakbeats', 'breakbeat'], title: 'Breakbeat', wiki: 'Breakbeat', text: 'Drum patterns built from sampled funk and soul drum breaks (like the Amen break), chopped and looped. The backbone of drum and bass and jungle.', listen: 'Fast, chopped drum-break patterns with a live, shuffling feel, not a plain four-on-the-floor kick.', audio: { file: 'Amidst_the_Raindrops_clip.ogg', path: '6/64', credit: 'Wickethewok, CC BY-SA 2.5' } },
	{ words: ['walking upright bass', 'walking bass'], title: 'Walking bass', wiki: 'Walking_bass', text: 'A jazz bass line that moves on every beat, mostly in steps, outlining the chords like someone walking at an even pace.', listen: 'An acoustic bass playing one note on every beat, moving step by step.', audio: { file: 'Jazz_walking_bass_on_double_bass.oga', path: '7/73', credit: 'Serolillo, CC BY 2.5' } },
	{ words: ['unmetered'], title: 'Unmetered', wiki: 'Taqsim', text: 'Music with no steady beat, which the player shapes freely. In Arabic music an unmetered solo introduction is a taqsim.', listen: 'A free passage with no steady beat, where the player shapes the time.' },

	// ── Keys and scales outside the Western system ──
	{ words: ['maqam'], title: 'Maqam', wiki: 'Arabic_maqam', text: 'The Arabic system of melodic modes. Each maqam has its own scale, including notes between Western semitones, and its own typical phrases and mood.', listen: 'Melodies built on Arabic modes, including in-between (quarter-tone) notes, with ornamented phrases. Plain Western scales miss it.', audio: { file: 'Arabic-scale_rast.ogg', path: '8/88', credit: 'Wikimedia Commons, CC BY-SA 3.0' } },
	{ words: ['bayati'], title: 'Bayati', wiki: 'Bayati_(maqam)', text: 'One of the most common Arabic maqams. Its second note is lowered by about a quarter tone, a sound Western minor scales cannot play.', listen: 'The characteristic slightly flat second note of Bayati, between a Western half step and whole step above the home note.', audio: { file: 'Arabic-scale_bayati.ogg', path: '2/2b', credit: 'Wikimedia Commons, CC BY-SA 3.0' } },
	{ words: ['dadra taal', 'dadra'], title: 'Dadra', wiki: 'Dadra', text: 'A light six-beat rhythmic cycle (3+3) in Hindustani music, and the name of a light-classical song style sung in it.', listen: 'A light, swaying six-beat cycle (3+3) on the tabla.' },
	{ words: ['taal', 'tala'], title: 'Taal', wiki: 'Tala_(music)', text: 'A rhythmic cycle in Indian classical music: a fixed number of beats, grouped and accented in a set way, that repeats throughout a piece.', listen: 'A rhythm cycle that keeps returning to a strong first beat (sam), played on tabla.' },
	{ words: ['hindustani light-classical', 'hindustani'], title: 'Hindustani music', wiki: 'Hindustani_classical_music', text: 'The classical music of North India, built on raga (melody) and taal (rhythm). Light-classical forms such as thumri and dadra are shorter, more romantic songs.', listen: 'Ornamented, gliding vocal lines over a drone, with tabla and harmonium, in the North Indian style.', audio: { file: 'Ustad_Abdul_Karim_Khan-_Jamuna_Ke_Teer_-_Thumri_in_Raag_Bhairvi.wav', path: '1/15', credit: 'Ustad Abdul Karim Khan, public domain' } },
	{ words: ['drone'], title: 'Drone', wiki: 'Drone_(music)', text: 'A note or chord held continuously under the music, like the hum of a tanpura or bagpipe.', listen: 'One held note or chord sounding under everything, all the way through.', audio: { file: 'Skye_Boat_Song.ogg', path: '3/3c', credit: 'Clan Stewart Pipe Band, CC BY-SA 2.0' } },

	// ── Instruments ──
	{ words: ['upright bass'], title: 'Upright bass', wiki: 'Double_bass', text: 'The double bass: the largest string instrument, played standing. In jazz it is usually plucked, giving a warm, round tone.', listen: 'A warm, woody, plucked acoustic bass with a soft thump, not an electric bass guitar.', image: { file: 'AGK_bass1_full.jpg', credit: 'AndrewKepert, CC BY-SA 3.0' }, audio: { file: 'Jazz_walking_bass_on_double_bass.oga', path: '7/73', credit: 'Serolillo, CC BY 2.5' } },
	{ words: ['brushed drums', 'brushes'], title: 'Brushes', wiki: 'Brush_(percussion)', text: 'Drum sticks made of fanned wires. Swept across the snare they make a soft swish instead of a sharp crack: the classic sound of quiet jazz.', listen: 'A soft swish and gentle taps on the snare instead of sharp stick hits.' },
	{ words: ['piano trio'], title: 'Piano trio', wiki: 'Jazz_trio', text: 'In jazz, piano, double bass and drums. (In classical music, a piano trio is piano, violin and cello.)', listen: 'Only piano, upright bass and drums.', image: { file: 'Jazz_Trio_in_Community_Garden_(5045973149).jpg', credit: 'Geoff Peters from Vancouver, BC, Canada, CC BY 2.0' } },
	{ words: ['rhodes'], title: 'Rhodes', wiki: 'Rhodes_piano', text: 'An electric piano whose hammers strike metal tines, giving a bell-like, warm, slightly glassy tone. A staple of soul, jazz-funk and neo-soul.', listen: 'A warm, bell-like electric piano that slightly wobbles, not a plain acoustic piano.', image: { file: 'Rhodes_MkI_Stage_88_1970.jpg', credit: 'Docrobbie, CC BY-SA 4.0' }, audio: { file: 'Rhodes_Mark_I_Tubeamp.ogg', path: 'b/b6', credit: 'Fetz, public domain' } },
	{ words: ['slap bass'], title: 'Slap bass', wiki: 'Slapping_(music)', text: 'Bass guitar played by slapping the strings with the thumb and popping them with a finger: a percussive, snappy sound from funk.', listen: 'A snappy, percussive bass with thumb thumps and popped high notes.', image: { file: 'Larry_Graham_(10398937003).jpg', credit: 'blu-news.org, CC BY-SA 2.0' }, audio: { file: 'Funky_Slap_Bass_line.ogg', path: 'b/b0', credit: 'Serolillo, CC BY 2.5' } },
	{ words: ['pedal steel'], title: 'Pedal steel guitar', wiki: 'Pedal_steel_guitar', text: 'A guitar laid flat and played with a steel bar, with pedals and knee levers that bend notes. Its gliding, crying sound is the voice of country music.', listen: 'Gliding, crying guitar notes that bend smoothly between pitches.', image: { file: 'Pedals_steel_guitar_moderne.jpg', credit: 'Patlaff, CC BY-SA 3.0' }, audio: { file: 'Pedal_Steel_demo_of_E9_sound.ogg', path: 'a/a6', credit: 'Eagledj, CC0' } },
	{ words: ['slide guitar'], title: 'Slide guitar', wiki: 'Slide_guitar', text: 'Guitar played with a glass or metal tube sliding along the strings, so notes glide and wail like a voice. Central to Delta blues.', listen: 'Guitar notes that glide and wail between pitches, with a metallic edge.', image: { file: 'Fingandslide.jpg', credit: 'Lubos Bena, CC BY-SA 3.0' } },
	{ words: ['nylon-string guitar'], title: 'Nylon-string guitar', wiki: 'Classical_guitar', text: 'The classical or Spanish guitar: nylon strings give a softer, rounder tone than steel. Used in bossa nova, flamenco and Latin pop.', listen: 'A soft, round classical guitar tone, warmer and less jangly than steel strings.', image: { file: 'Classical_Guitar_two_views2.png', credit: 'User:Martin Möller, CC BY-SA 2.0 de' }, audio: { file: 'ClassicalRiff.ogg', path: '9/96', credit: 'RiverCO, CC BY-SA 3.0' } },
	{ words: ['fingerpicked'], title: 'Fingerpicking', wiki: 'Fingerstyle_guitar', text: 'Guitar played by plucking individual strings with the fingers instead of strumming with a pick, so bass and melody can sound together.', listen: 'Individual plucked strings in a flowing pattern, often bass and melody at once, not strummed chords.' },
	{ words: ['fiddle'], title: 'Fiddle', wiki: 'Fiddle', text: 'A violin, played in folk and country styles: more rhythmic and ornamented, with slides and double stops.', listen: 'A violin played in a folk or country way: bouncing rhythm, slides and lively ornaments.', image: { file: 'Morris_fiddler_-_Festivals_of_Winds,_2012.jpg', credit: 'Newtown grafitti from Sydney, Australia, CC BY 2.0' } },
	{ words: ['banjo'], title: 'Banjo', wiki: 'Banjo', text: 'A string instrument with a drum-like body, giving a bright, twangy, percussive sound heard in bluegrass and country.', listen: 'A bright, twangy, plucked sound, often fast rolling patterns.' },
	{ words: ['accordion'], title: 'Accordion', wiki: 'Accordion', text: 'A squeezebox: bellows push air through reeds while buttons or keys pick the notes. The sound of French musette and many folk traditions.', listen: 'A reedy, breathing squeezebox sound with chords and melody, typical of French musette.', image: { file: 'A_converter_free-bass_piano-accordion_and_a_Russian_bayan.jpg', credit: 'Necz0r, CC BY-SA 3.0' }, audio: { file: 'Pietro_Frosini_-_New_York_Blues_(1916)_-_hiss_reduced.ogg', path: '3/3d', credit: 'Pietro Frosini (1916), public domain' } },
	{ words: ['cello'], title: 'Cello', wiki: 'Cello', text: 'A large bowed string instrument played seated, with a deep, singing tone close to the human voice.', listen: 'A deep, singing bowed string sound, close to a low human voice.', image: { file: 'Cello_front_side.png', credit: 'Georg Feitscher, CC BY 3.0' }, audio: { file: 'Bach_-_Cello_Suite_no._1_in_G_major,_BWV_1007_-_I._Prélude.ogg', path: '9/9d', credit: 'Pablo Casals, public domain' } },
	{ words: ['alto saxophone'], title: 'Alto saxophone', wiki: 'Alto_saxophone', text: 'A mid-sized saxophone with a bright, agile, singing tone, common in jazz, funk and 1980s pop solos.', listen: 'A bright, agile saxophone line or solo, clearly a sax and not a synth imitation.', image: { file: 'Yamaha_Saxophone_YAS-62.png', credit: 'Yamaha Corporation, CC BY-SA 4.0' }, audio: { file: 'Chromatic.ogg', path: 'b/bf', credit: 'Adwiii, CC BY-SA 3.0' } },
	{ words: ['congas'], title: 'Congas', wiki: 'Conga', text: 'Tall Afro-Cuban hand drums, played in pairs or threes, giving the warm, melodic tumbao groove of salsa and rumba.', listen: 'Warm, tuned hand-drum patterns (the tumbao) under the band.', image: { file: 'Collectie_Nationaal_Museum_van_Wereldculturen_TM-6335-1a_Enkelvellige_tonvormige_buistrom,_onderdeel_van_een_set_Cuba.jpg', credit: 'Nationaal Museum van Wereldculturen, CC BY-SA 3.0' } },
	{ words: ['timbales'], title: 'Timbales', wiki: 'Timbales', text: 'Two shallow metal-shelled drums with cowbells, played with sticks: the sharp fills and rim clicks in salsa.', listen: 'Sharp metallic drum fills, rim clicks and cowbell, especially leading into new sections.', image: { file: 'Timbalesy_HLTBR-1011_firmy_Hayman.jpg', credit: 'muzyczny.pl, CC BY-SA 4.0' }, audio: { file: 'Timbales.ogg', path: '6/69', credit: 'Krol111, CC BY-SA 4.0' } },
	{ words: ['montuno'], title: 'Montuno', wiki: 'Montuno', text: 'A repeated, syncopated piano pattern locked to the clave, which drives salsa and son. Also the lively section where the lead singer improvises over the coro.', listen: 'A repeating, off-beat piano figure that keeps the salsa groove moving.' },
	{ words: ['coro'], title: 'Coro', wiki: 'Salsa_music', text: 'Spanish for chorus: the backing singers in salsa who repeat a short refrain while the lead singer improvises in between.', listen: 'A group of backing singers repeating a short refrain, answered by the lead.' },
	{ words: ['mambo'], title: 'Mambo section', wiki: 'Mambo_(music)', text: 'In salsa, an instrumental section where the horns play interlocking riffs over the band, building the song to its peak.', listen: 'A section where the horns take over with punchy, interlocking riffs.' },
	{ words: ['oud'], title: 'Oud', wiki: 'Oud', text: 'A short-necked, fretless lute with a round, pear-shaped body: the central instrument of Arabic music, with a warm, woody tone.', listen: 'A warm, woody plucked lute with no frets, so notes can slide and bend.', image: { file: 'Ūd_MET_DP340079.jpg', credit: 'The Metropolitan Museum of Art, CC0' }, audio: { file: 'OUD.ogg', path: '0/03', credit: 'Houssem bettaibi, CC BY-SA 3.0' } },
	{ words: ['qanun'], title: 'Qanun', wiki: 'Qanun_(instrument)', text: 'A large flat zither laid on the lap and plucked with picks on the fingers. Small levers retune strings for the quarter tones of each maqam.', listen: 'Fast, shimmering plucked runs, like a harp, with Arabic ornaments.', image: { file: 'Qānūn_-_MET_89.4.330.jpg', credit: 'The Metropolitan Museum of Art, CC0' } },
	{ words: ['riqq'], title: 'Riqq', wiki: 'Riq', text: 'A small Arabic tambourine with a fish-skin head and pairs of brass jingles, which keeps the rhythm with crisp, detailed patterns.', listen: 'A crisp tambourine with bright jingles playing detailed patterns.' },
	{ words: ['bağlama', 'baglama', 'saz'], title: 'Bağlama', wiki: 'Bağlama', text: 'The Turkish long-necked lute (also called saz), with a bright, ringing tone, central to Anatolian folk music.', listen: 'A bright, ringing, metallic long-necked lute playing quick melodic lines.', image: { file: 'Tamburasaz-Baglamasaz.jpg', credit: 'Wikimedia Commons, CC BY-SA 3.0' }, audio: { file: 'Saz_(sonido_del_instrumento).ogg', path: '3/39', credit: 'Poniol, CC BY-SA 3.0' } },
	{ words: ['davul'], title: 'Davul', wiki: 'Davul', text: 'A large double-headed drum from Turkey and the Balkans, played with a heavy stick on one side and a thin switch on the other: the loud heart of village celebrations.', listen: 'A big, booming bass drum with sharp, cracking off-beats.', image: { file: 'Mehter_davul.jpg', credit: 'Michal Maňas, CC BY 4.0' }, audio: { file: 'Davul_demo.ogg', path: '4/43', credit: 'Derbake, CC BY-SA 4.0' } },
	{ words: ['harmonium'], title: 'Harmonium', wiki: 'Harmonium', text: 'A small keyboard instrument where a hand-pumped bellows blows air through reeds. In Indian music it follows and supports the singer.', listen: 'A reedy, breathy keyboard sound following the singer’s melody.' },
	{ words: ['tabla'], title: 'Tabla', wiki: 'Tabla', text: 'A pair of North Indian hand drums, a small high one and a larger bass one, that can bend pitch and play intricate rhythmic syllables.', listen: 'Pitched hand drums with a ringing high drum and a bass drum that swoops up and down in pitch.', image: { file: 'Prop._Tabla.jpg', credit: 'Wikimedia Commons, CC BY-SA 3.0' } },
	{ words: ['tanpura'], title: 'Tanpura', wiki: 'Tanpura', text: 'A long-necked string instrument that only plays a shimmering drone, giving the singer a constant reference pitch.', listen: 'A shimmering, buzzing drone that never changes, under the whole piece.' },
	{ words: ['808s', '808'], title: '808', wiki: 'Roland_TR-808', text: 'The Roland TR-808 drum machine, and especially its long, booming bass drum, tuned like a bass line: the foundation of trap and much hip-hop.', listen: 'A long, deep, booming bass drum that slides between notes and acts as the bass line.', image: { file: 'TR-808_-_MIM,_Phoenix_(2019-08-30_14.59.26_by_Bryan_Pocius)_(cropped).jpg', credit: 'Bryan Pocius from New York, USA, CC BY 2.0' }, audio: { file: '808patterns_01.ogg', path: 'a/a7', credit: 'Theofanis Siassios, CC BY-SA 3.0' } },
	{ words: ['drum machine'], title: 'Drum machine', wiki: 'Drum_machine', text: 'An electronic instrument that plays programmed drum patterns with perfectly steady timing: the sound of electro, house and techno.', listen: 'Electronic drums with perfectly steady, mechanical timing.', image: { file: 'Elektron_Analog_RYTM_-_2014_NAMM_Show.jpg', credit: 'Brandon Daniel from USA, CC BY-SA 2.0' } },
	{ words: ['bass sequence'], title: 'Sequencer', wiki: 'Music_sequencer', text: 'A device that plays a programmed pattern of notes in a loop. A sequenced bass line repeats with machine-like precision.', listen: 'A tight, repeating synth bass pattern with machine-like precision.' },
	{ words: ['synth pads'], title: 'Synth pad', wiki: 'Synth_pad', text: 'Soft, sustained synthesizer chords that fill the background like a cushion of sound.', listen: 'Soft, sustained synth chords filling the background.' },
	{ words: ['synth stab'], title: 'Stab', wiki: 'Orchestra_hit', text: 'A short, punchy chord hit, cut off sharply. Synth stabs are a hallmark of house and techno.', listen: 'Short, punchy chord hits that cut off sharply.', audio: { file: 'Orchestra_hit.ogg', path: '7/7d', credit: 'Mattgirling, CC BY-SA 3.0' } },
	{ words: ['sub bass'], title: 'Sub-bass', wiki: 'Sub-bass', text: 'The very lowest bass, below about 60 Hz: felt as much as heard, especially on club speakers.', listen: 'Very deep bass you feel more than hear. On small speakers it may be faint, so use headphones.' },
	{ words: ['field recordings'], title: 'Field recording', wiki: 'Field_recording', text: 'Sounds recorded outside a studio, such as rain, birds, streets or voices, used as part of the music.', listen: 'Real-world sounds (rain, birds, streets, rooms) woven into the music.' },

	// ── Voices and vocal style ──
	{ words: ['harsh vocals', 'screamed'], title: 'Harsh vocals', wiki: 'Harsh_vocals', text: 'Screamed or growled singing used in metal and hardcore. Done well, it is controlled and the words stay intelligible.', listen: 'Screamed or growled vocals that are controlled and rhythmic, ideally with words you can still make out.' },
	{ words: ['runs'], title: 'Runs', wiki: 'Melisma', text: 'Quick strings of notes sung on one syllable (melisma), the decorative flourishes of soul and R&B singers.', listen: 'Quick, smooth vocal flourishes across several notes on one syllable, sung cleanly and in tune.', audio: { file: 'U.S._Army_Band_-_Angels_We_Have_Heard_on_High.ogg', path: '8/87', credit: 'U.S. Army Band, public domain' } },
	{ words: ['ad-libs'], title: 'Ad-libs', wiki: 'Ad_lib', text: 'Improvised extra words, cries and phrases a singer adds around the main melody.', listen: 'Extra improvised words and cries around the main vocal, often in the background or between lines.' },
	{ words: ['internal rhymes'], title: 'Internal rhyme', wiki: 'Internal_rhyme', text: 'Rhymes within a line rather than only at the ends of lines: a mark of skilled rap writing.', listen: 'Rhymes inside the lines, not only at the end, landing in rhythm.' },
	{ words: ['flows', 'flow'], title: 'Flow', wiki: 'Flow_(music)', text: 'How a rapper rides the beat: rhythm, speed, pauses and where the rhymes fall.', listen: 'A rap that rides the beat confidently, with rhythm and pauses that change and stay on time.' },
	{ words: ['alto'], title: 'Alto', wiki: 'Alto', text: 'The lower female voice (also the second-highest choir part): darker and fuller than a soprano.', listen: 'A lower, darker female voice rather than a high, bright soprano.' },

	// ── Genres ──
	{ words: ['minimal techno'], title: 'Minimal techno', wiki: 'Minimal_techno', text: 'A stripped-down form of techno: few sounds, lots of repetition and small changes over time, so tiny details become hypnotic.', listen: 'A few sounds repeating, with small, slow changes. Busy melodies or big drops miss the style.', audio: { file: 'André_Michelle_-_Construct_Infinity.ogg', path: 'e/e3', credit: 'André Michelle, CC BY-SA 3.0' } },
	{ words: ['techno'], title: 'Techno', wiki: 'Techno', text: 'Electronic dance music born in 1980s Detroit: a steady four-on-the-floor beat around 120–140 BPM, machine rhythms and repetition.', listen: 'A steady, driving, machine-made beat and repetition, with few or no vocals.' },
	{ words: ['ambient'], title: 'Ambient', wiki: 'Ambient_music', text: 'Music made for atmosphere rather than beat or song, slowly unfolding textures you can listen to closely or let fade into the background. Brian Eno named it.', listen: 'Slowly evolving textures without a strong beat or catchy song shape.', audio: { file: 'Tamaki_Tso_-_La_Silla_-_01_Interstellar.flac', path: 'a/a5', credit: 'Tamaki Tso, CC BY 3.0' } },
	{ words: ['house'], title: 'House', wiki: 'House_music', text: 'Dance music from 1980s Chicago: four-on-the-floor kick around 120–128 BPM, off-beat hi-hats, piano chords and soulful vocals.', listen: 'A four-on-the-floor kick, off-beat hi-hats and a warm, steady groove around 120–128 BPM.', audio: { file: 'House_Music_Demo.ogg', path: '8/88', credit: 'Wickethewok, CC BY-SA 3.0' } },
	{ words: ['dance-pop'], title: 'Dance-pop', wiki: 'Dance-pop', text: 'Pop songs built for the dance floor: club beats under catchy, chorus-driven songwriting.', listen: 'A club beat under a catchy pop song with a big chorus.' },
	{ words: ['liquid drum and bass', 'drum and bass'], title: 'Liquid drum and bass', wiki: 'Liquid_funk', text: 'A smooth, melodic style of drum and bass: fast breakbeats around 170–175 BPM under warm chords, deep sub bass and soulful vocals.', listen: 'Fast breakbeats with smooth, warm chords and a deep bass underneath.', audio: { file: 'Ars_Niemo_-_Small_Talk_Build_IV.ogg', path: '0/08', credit: 'Eric Niemeyer, CC BY 3.0' } },
	{ words: ['electroclash'], title: 'Electroclash', wiki: 'Electroclash', text: 'Early-2000s electronic music mixing 1980s synth-pop and electro with punk attitude: cold drum machines, analog synths and deadpan vocals.', listen: 'Cold drum machines, buzzy analog synths and cool, deadpan vocals.' },
	{ words: ['boom-bap', 'boom bap'], title: 'Boom bap', wiki: 'Boom_bap', text: 'The classic 1990s East Coast hip-hop sound, named after its hard kick (boom) and snare (bap): sampled loops, dusty drums and lyric-focused rap.', listen: 'A hard kick and cracking snare on a sampled, slightly dusty loop, with the rap up front.' },
	{ words: ['trap beat', 'trap'], title: 'Trap', wiki: 'Trap_music', text: 'Hip-hop from the US South with booming 808 bass, rapid-fire hi-hats and sparse, dark melodies, usually felt in half time.', listen: 'Booming 808 bass, fast rattling hi-hats and a slow, heavy half-time feel.' },
	{ words: ['neo-soul'], title: 'Neo-soul', wiki: 'Neo_soul', text: 'Soul music from the late 1990s on, mixing classic soul with jazz chords and hip-hop grooves (Erykah Badu, D’Angelo).', listen: 'Warm jazz chords, a laid-back groove and soulful, expressive vocals.' },
	{ words: ['salsa'], title: 'Salsa', wiki: 'Salsa_music', text: 'Latin dance music from New York’s Puerto Rican and Cuban communities, built on son clave, piano montunos, brass and lively percussion.', listen: 'Clave-based rhythm, piano montuno, congas and timbales, and bright brass.' },
	{ words: ['reggaeton'], title: 'Reggaeton', wiki: 'Reggaeton', text: 'Latin urban music from Puerto Rico built on the dembow rhythm, mixing hip-hop, dancehall and Latin pop.', listen: 'The dembow beat with Latin pop melodies and rap-like vocal phrasing.', audio: { file: 'Perreo_Wiki.wav', path: '9/94', credit: 'ProtoplasmaKid, CC BY-SA 4.0' } },
	{ words: ['bossa nova'], title: 'Bossa nova', wiki: 'Bossa_nova', text: 'Brazilian music from the late 1950s that blends samba rhythm with jazz harmony: soft voice, nylon-string guitar and gentle syncopation.', listen: 'A soft, intimate voice and gentle nylon-string guitar with a quiet samba rhythm.' },
	{ words: ['chanson'], title: 'Chanson', wiki: 'Chanson', text: 'The French song tradition where the lyrics come first: poetic, story-telling songs, often with accordion and acoustic instruments (Piaf, Brel).', listen: 'Lyrics up front, sung expressively, with acoustic accompaniment such as accordion.' },
	{ words: ['city pop'], title: 'City pop', wiki: 'City_pop', text: 'Polished Japanese pop from the late 1970s and 1980s, influenced by funk, soft rock and jazz: bright, urban and upbeat.', listen: 'Glossy 1980s production: funky bass, bright electric piano and smooth, upbeat vocals.' },
	{ words: ['k-pop'], title: 'K-pop', wiki: 'K-pop', text: 'South Korean pop: highly produced songs that switch styles within a track, group vocals and raps, and a dance break for the choreography.', listen: 'Polished production, a big hook, and often a change of style or a rap within the song.' },
	{ words: ['mandopop'], title: 'Mandopop', wiki: 'Mandopop', text: 'Pop music sung in Mandarin Chinese, from Taiwan, mainland China and beyond. Its ballads are known for piano, strings and big emotional choruses.', listen: 'Mandarin vocals with pop production, often piano or strings and an emotional chorus.' },
	{ words: ['indie pop'], title: 'Indie pop', wiki: 'Indie_pop', text: 'Melodic pop with a homemade or guitar-band feel, more modest and personal than mainstream pop.', listen: 'A catchy melody with a lighter, less polished sound than mainstream pop.' },
	{ words: ['pop rock'], title: 'Pop rock', wiki: 'Pop_rock', text: 'Rock with guitars and live drums but pop songwriting: catchy hooks and big choruses.', listen: 'Live drums and guitars with a catchy, singalong chorus.' },
	{ words: ['punk rock'], title: 'Punk rock', wiki: 'Punk_rock', text: 'Fast, loud, raw rock from the mid-1970s: short songs, simple chords and attitude over polish.', listen: 'Fast, loud, raw guitars and urgent vocals, with no polish.' },
	{ words: ['metalcore'], title: 'Metalcore', wiki: 'Metalcore', text: 'A blend of heavy metal and hardcore punk: screamed verses, sung choruses, tight riffs and heavy breakdowns.', listen: 'Heavy, tight riffs, screamed verses, sung choruses and a slow, crushing breakdown.' },
	{ words: ['progressive metal'], title: 'Progressive metal', wiki: 'Progressive_metal', text: 'Heavy metal with the ambition of progressive rock: odd time signatures, long complex songs and virtuoso playing.', listen: 'Complex, heavy riffs, odd meters and changing sections played with precision.' },
	{ words: ['progressive rock'], title: 'Progressive rock', wiki: 'Progressive_rock', text: 'Rock from the late 1960s on that borrows from classical and jazz: long forms, odd meters and complex arrangements.', listen: 'Long, complex sections, odd meters and changes of mood within one song.', audio: { file: 'The_Fourth_Colour.mp3', path: '4/48', credit: 'King Gizzard & the Lizard Wizard, public domain' } },
	{ words: ['traditional country'], title: 'Traditional country', wiki: 'Country_music', text: 'Country music in its older style: fiddle, pedal steel and acoustic guitar, plain story-telling and a twang in the voice.', listen: 'Fiddle, pedal steel and acoustic guitar with a plain, storytelling vocal and a twang.' },
	{ words: ['acoustic blues'], title: 'Acoustic blues', wiki: 'Country_blues', text: 'Blues played on acoustic guitar, often solo, in the tradition of the Mississippi Delta: slide guitar, a shuffle and twelve-bar verses.', listen: 'Acoustic guitar, often slide, with a shuffle feel and a raw, expressive voice.' }
];

// ── Patterns ──────────────────────────────────────────────────

const NOTE_NAMES: Record<string, string> = { flat: '♭', sharp: '♯' };
/** "D minor", "E-flat major", "F# minor". */
const KEY_RE = /\b([A-G])(?:[- ]?(flat|sharp)|([#b♭♯]))? (major|minor)\b/gi;
/** "7/8", "4/4", "3/4". */
const METER_RE = /(?<![\d/])(\d{1,2})\/(2|4|8|16)(?![\d/])/g;
/** "124 BPM", "140 bpm". */
const BPM_RE = /\b(\d{2,3}) ?bpm\b/gi;

function keyTerm(letter: string, acc: string | undefined, quality: string): MusicTerm {
	const a = acc ? (NOTE_NAMES[acc.toLowerCase()] ?? (acc === '#' ? '♯' : acc === 'b' ? '♭' : acc)) : '';
	const name = `${letter.toUpperCase()}${a} ${quality.toLowerCase()}`;
	const wikiName = `${letter.toUpperCase()}${a === '♭' ? '-flat' : a === '♯' ? '-sharp' : ''}_${quality.toLowerCase()}`;
	const minor = quality.toLowerCase() === 'minor';
	const root = (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }) as Record<string, number>)[letter.toUpperCase()] + (a === '♭' ? -1 : a === '♯' ? 1 : 0);
	return {
		demo: { kind: 'key', root: (root + 12) % 12, minor, label: `Hear the ${name} scale and chord` },
		title: name,
		wiki: wikiName,
		text: `A key whose home note is ${letter.toUpperCase()}${a}, built on the ${minor ? 'minor' : 'major'} scale. ${minor ? 'Minor keys tend to sound darker, sadder or more dramatic than major ones.' : 'Major keys tend to sound brighter and more settled than minor ones.'}`,
		listen: minor
			? 'A darker, more serious colour, and phrases that come to rest on a minor chord. Telling the exact key by ear takes training, but a bright, happy major sound is a clear miss.'
			: 'A bright, settled colour, and phrases that come to rest on a major chord. Telling the exact key by ear takes training, but a dark minor sound is a clear miss.'
	};
}

function meterTerm(n: number, d: number): MusicTerm {
	const unit = { 2: 'half notes', 4: 'quarter notes', 8: 'eighth notes', 16: 'sixteenth notes' }[d] ?? 'beats';
	const extra =
		n === 4 && d === 4
			? ' The most common meter in pop, rock and dance music.'
			: n === 3 && d === 4
				? ' The meter of the waltz: ONE-two-three.'
				: [5, 7, 9, 11, 13].includes(n)
					? ` An odd meter: the beats are grouped unevenly (for example ${n === 7 ? '2+2+3' : n === 9 ? '2+2+2+3' : n === 5 ? '3+2' : 'twos and threes'}), which gives a lopsided, restless pulse.`
					: '';
	const listen =
		n === 4 && d === 4
			? 'Count along: one-two-three-four, with the pattern restarting every four beats.'
			: n === 3 && d === 4
				? 'Count along: ONE-two-three. If it falls into fours, the meter is wrong.'
				: [5, 7, 9, 11, 13].includes(n)
					? `Count along: the pattern should restart every ${n} beats and feel slightly lopsided. Many systems slip back into an even 4/4.`
					: `Count along: the pattern should restart every ${n} beats.`;
	const groups =
		d === 8 && n % 3 === 0 && n > 3
			? Array(n / 3).fill(3)
			: { 5: [3, 2], 7: [2, 2, 3], 9: [2, 2, 2, 3], 11: [2, 2, 2, 2, 3], 13: [2, 2, 2, 2, 2, 3] }[n] ?? [n];
	const bpm = { 2: 60, 4: 100, 8: 240, 16: 400 }[d] ?? 100;
	return {
		title: `${n}/${d} time`,
		wiki: 'Time_signature',
		text: `A time signature: ${n} ${unit} in each bar.${extra}`,
		listen,
		demo: { kind: 'click', bpm, groups, bars: 4, label: groups.length > 1 ? `Hear ${n}/${d} counted ${groups.join('+')}` : `Hear ${n}/${d} counted` }
	};
}

function bpmTerm(n: number): MusicTerm {
	const feel = n < 80 ? 'slow' : n < 105 ? 'relaxed to moderate' : n < 135 ? 'the typical range of pop and dance music' : n < 160 ? 'fast' : 'very fast, as in drum and bass';
	return {
		title: `${n} BPM`,
		wiki: 'Tempo',
		text: `Tempo in beats per minute: how fast the pulse goes. ${n} BPM is ${feel}.`,
		demo: { kind: 'click', bpm: n, groups: [4], bars: 4, label: `Hear ${n} BPM` },
		listen: `Tap along: about ${n} taps a minute, ${(n / 60).toFixed(1).replace(/\.0$/, '')} a second. A clearly faster or slower song, or one that drifts, misses it. Hip-hop and trap are often felt at half that speed.`
	};
}

// ── Finding terms in text ────────────────────────────────────

export type Segment = { text: string; term?: MusicTerm };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Each word list as one pattern; a space also matches a hyphen and the other way round. */
const WORD_RE = new RegExp(
	TERMS.flatMap((t, i) => t.words.map((w, j) => ({ name: `t${i}_${j}`, p: escape(w).replace(/[ -]/g, '[ -]'), len: w.length })))
		.sort((a, b) => b.len - a.len)
		.map(({ name, p }) => `(?<${name}>${p})`)
		.join('|'),
	'giu'
);
const BOUNDARY = /[\p{L}\p{N}]/u;

/**
 * Text split into plain runs and explained terms. Each term is explained once,
 * where it first appears; overlapping matches keep the earlier, then the longer.
 */
export function annotate(text: string): Segment[] {
	type Hit = { start: number; end: number; key: string; term: MusicTerm };
	const hits: Hit[] = [];
	for (const m of text.matchAll(WORD_RE)) {
		const start = m.index!, end = start + m[0].length;
		if ((start > 0 && BOUNDARY.test(text[start - 1])) || (end < text.length && BOUNDARY.test(text[end]))) continue;
		const group = Object.entries(m.groups ?? {}).find(([, v]) => v !== undefined)![0];
		const i = +group.slice(1, group.indexOf('_'));
		hits.push({ start, end, key: `w${i}`, term: TERMS[i] });
	}
	for (const m of text.matchAll(KEY_RE)) {
		const term = keyTerm(m[1], m[2] ?? m[3], m[4]);
		hits.push({ start: m.index!, end: m.index! + m[0].length, key: term.title, term });
	}
	for (const m of text.matchAll(METER_RE)) {
		const term = meterTerm(+m[1], +m[2]);
		hits.push({ start: m.index!, end: m.index! + m[0].length, key: term.title, term });
	}
	for (const m of text.matchAll(BPM_RE)) hits.push({ start: m.index!, end: m.index! + m[0].length, key: 'bpm', term: bpmTerm(+m[1]) });

	hits.sort((a, b) => a.start - b.start || b.end - a.end);
	const out: Segment[] = [];
	const used = new Set<string>();
	let at = 0;
	for (const h of hits) {
		if (h.start < at || used.has(h.key)) continue;
		if (h.start > at) out.push({ text: text.slice(at, h.start) });
		out.push({ text: text.slice(h.start, h.end), term: h.term });
		used.add(h.key);
		at = h.end;
	}
	if (at < text.length) out.push({ text: text.slice(at) });
	return out;
}

export const wikiUrl = (t: MusicTerm) => `https://en.wikipedia.org/wiki/${encodeURIComponent(t.wiki).replace(/%2F/g, '/')}`;

/** Every fixed term's Wikipedia article, for checking the links. */
export const allWikiTitles = () => [...new Set(TERMS.map((t) => t.wiki))];
