// Music terms MIB explains where they appear in a brief (the request both
// systems were given): genres, instruments, forms, voices and rhythms, each
// with a short explanation in plain words and a link for more. Keys ("D minor"),
// time signatures ("7/8") and tempos ("124 BPM") are recognised by pattern.
//
// To add a term: give it the words it is found by (any case; a space also
// matches a hyphen), a short explanation of what you would hear, and the
// Wikipedia article (the part after /wiki/).

export interface MusicTerm {
	/** Shown as the card's heading. */
	title: string;
	/** What it is and what you would hear, in one to three sentences. */
	text: string;
	/** Wikipedia article title, as in its address (Pedal_steel_guitar). */
	wiki: string;
}

type Entry = MusicTerm & { words: string[] };

const TERMS: Entry[] = [
	// ── Classical forms, voices and expression ──
	{ words: ['string quartet'], title: 'String quartet', wiki: 'String_quartet', text: 'Four string players: two violins, a viola and a cello. Also the name of a piece written for them, usually in three or four movements.' },
	{ words: ['movement'], title: 'Movement', wiki: 'Movement_(music)', text: 'A self-contained section of a longer classical work, like a chapter of a book. Movements usually contrast in tempo and mood, and there is often a pause between them.' },
	{ words: ['romantic era'], title: 'Romantic era', wiki: 'Romantic_music', text: 'Western classical music from about 1820 to 1900 (Schubert, Chopin, Brahms, Tchaikovsky): big emotions, rich chromatic harmony, sweeping melodies and wide contrasts of loud and soft.' },
	{ words: ['dynamics'], title: 'Dynamics', wiki: 'Dynamics_(music)', text: 'How loud or soft the music is, and how that changes: from a whisper (pianissimo) to full force (fortissimo), with gradual swells and sudden contrasts.' },
	{ words: ['art song'], title: 'Art song', wiki: 'Art_song', text: 'A poem set to music for a trained solo voice, usually with piano, where the music follows the meaning of each line closely. Schubert’s Lieder are classic examples.' },
	{ words: ['contemporary classical'], title: 'Contemporary classical', wiki: 'Contemporary_classical_music', text: 'Classical concert music written today or in the recent past. It can range from tonal and lyrical to experimental, and often avoids the regular verse–chorus shapes of pop.' },
	{ words: ['mezzo-soprano'], title: 'Mezzo-soprano', wiki: 'Mezzo-soprano', text: 'The classical female voice between soprano and contralto: a little lower and often warmer than a soprano.' },
	{ words: ['stanza', 'stanzas'], title: 'Stanza', wiki: 'Stanza', text: 'A group of lines in a poem or lyric, set apart like a paragraph. In songs, a verse is usually one stanza.' },
	{ words: ['satb'], title: 'SATB', wiki: 'SATB', text: 'Soprano, alto, tenor and bass: the four standard parts of a choir, from highest to lowest voice.' },
	{ words: ['chamber choir'], title: 'Chamber choir', wiki: 'Chamber_choir', text: 'A small choir, often a dozen to a few dozen singers, so each part is clear and the blend is intimate.' },
	{ words: ['unaccompanied', 'a cappella'], title: 'A cappella', wiki: 'A_cappella', text: 'Voices alone, with no instruments. Any rhythm or harmony has to come from the singers themselves.' },
	{ words: ['unison'], title: 'Unison', wiki: 'Unison', text: 'Everyone sings or plays the same melody on the same notes at once, so it sounds like one strong line.' },
	{ words: ['octaves'], title: 'Octave', wiki: 'Octave', text: 'The same note at double or half the pitch. When men and women sing “the same” tune together, they are usually singing it in octaves.' },
	{ words: ['four-part harmony'], title: 'Four-part harmony', wiki: 'Four-part_harmony', text: 'Four voices each singing their own line, which together form full chords, as in a hymn.' },
	{ words: ['legato'], title: 'Legato', wiki: 'Legato', text: 'Notes sung or played smoothly connected, with no gaps between them: the opposite of short, detached (staccato) notes.' },
	{ words: ['waltz'], title: 'Waltz', wiki: 'Waltz', text: 'A dance in three beats to the bar, with a strong first beat: ONE-two-three, ONE-two-three.' },
	{ words: ['prepared piano'], title: 'Prepared piano', wiki: 'Prepared_piano', text: 'A piano with objects such as screws, rubber or paper placed on or between its strings, so it sounds like percussion or bells. Made famous by John Cage.' },
	{ words: ['musical-theatre', 'musical theatre', 'musical theater'], title: 'Musical theatre', wiki: 'Musical_theatre', text: 'Stage shows that tell a story through songs, spoken dialogue and dance. Songs are sung in character and move the story on.' },
	{ words: ['pit orchestra'], title: 'Pit orchestra', wiki: 'Orchestra_pit', text: 'The orchestra that accompanies a stage show, seated in a pit in front of the stage. For musicals it is often small: piano, a few strings, winds and drums.' },
	{ words: ['duet'], title: 'Duet', wiki: 'Duet', text: 'A piece for two performers. In a vocal duet the two singers trade lines and also sing together, often in harmony.' },

	// ── Song form ──
	{ words: ['pre-chorus'], title: 'Pre-chorus', wiki: 'Song_structure', text: 'A short section between a verse and the chorus that builds tension, so the chorus feels like a release.' },
	{ words: ['bridge'], title: 'Bridge', wiki: 'Bridge_(music)', text: 'A contrasting section, usually after the second chorus, with new chords or melody, that leads back to the last chorus.' },
	{ words: ['hook'], title: 'Hook', wiki: 'Hook_(music)', text: 'The short, catchy phrase that sticks in your head, often the title line of the chorus.' },
	{ words: ['call and response'], title: 'Call and response', wiki: 'Call_and_response_(music)', text: 'One voice or instrument plays a phrase and another answers it. Central to African and African-American music, gospel, blues and salsa.' },
	{ words: ['breakdown'], title: 'Breakdown', wiki: 'Breakdown_(music)', text: 'A section where most of the instruments drop out or the rhythm is stripped back, before the music builds again. In metalcore, a slow, heavy, chugging section.' },
	{ words: ['dubstep-style drop'], title: 'Drop', wiki: 'Drop_(music)', text: 'The moment in electronic dance music when the beat and bass hit after a build-up. A dubstep drop is a heavy, wobbling bass section.' },
	{ words: ['twelve-bar blues', '12-bar blues'], title: 'Twelve-bar blues', wiki: 'Twelve-bar_blues', text: 'The classic blues chord pattern: twelve bars that move between three chords (I, IV and V), then repeat for the next verse.' },
	{ words: ['aab lyric pattern', 'aab'], title: 'AAB pattern', wiki: 'Twelve-bar_blues', text: 'The blues verse form: a line is sung (A), sung again (A), then answered by a rhyming line (B), one line per four bars.' },

	// ── Rhythm and feel ──
	{ words: ['syncopated', 'syncopation'], title: 'Syncopation', wiki: 'Syncopation', text: 'Accents that land between or ahead of the main beats, which makes a rhythm feel off-balance, springy or funky.' },
	{ words: ['shuffle'], title: 'Shuffle', wiki: 'Shuffle_note', text: 'A rolling, lilting rhythm where each beat is split long-short (da-ba da-ba), common in blues, country and boogie.' },
	{ words: ['medium swing', 'swing'], title: 'Swing', wiki: 'Swing_(jazz_performance_style)', text: 'The lilting jazz feel where pairs of eighth notes are played long-short instead of evenly, giving the music forward motion.' },
	{ words: ['half time', 'half-time'], title: 'Half time', wiki: 'Half-time_(music)', text: 'The drums play as if the tempo were halved (the snare on beat 3 instead of 2 and 4), so it feels slower and heavier while the tempo stays the same.' },
	{ words: ['four-on-the-floor'], title: 'Four on the floor', wiki: 'Four_on_the_floor_(music)', text: 'A steady kick drum on every beat of a 4/4 bar: the pulse of disco and house.' },
	{ words: ['behind the beat'], title: 'Behind the beat', wiki: 'Groove_(music)', text: 'Playing a hair late against the pulse, which gives a relaxed, laid-back feel. Typical of neo-soul and some hip-hop.' },
	{ words: ['aksak'], title: 'Aksak', wiki: 'Aksak', text: 'Turkish for “limping”: rhythms that mix groups of two and three beats, such as 2+2+2+3 in a nine-beat bar, so the pulse feels lopsided but danceable.' },
	{ words: ['son clave', 'clave'], title: 'Son clave', wiki: 'Clave_(rhythm)', text: 'The five-stroke rhythm pattern at the heart of Cuban music and salsa, over two bars. In 2-3 clave, the bar with two strokes comes first.' },
	{ words: ['dembow'], title: 'Dembow', wiki: 'Dembow', text: 'The boom-ch-boom-chick drum pattern under reggaeton, which came from Jamaican dancehall by way of Panama and Puerto Rico.' },
	{ words: ['breakbeats', 'breakbeat'], title: 'Breakbeat', wiki: 'Breakbeat', text: 'Drum patterns built from sampled funk and soul drum breaks (like the Amen break), chopped and looped. The backbone of drum and bass and jungle.' },
	{ words: ['walking upright bass', 'walking bass'], title: 'Walking bass', wiki: 'Walking_bass', text: 'A jazz bass line that moves on every beat, mostly in steps, outlining the chords like someone walking at an even pace.' },
	{ words: ['unmetered'], title: 'Unmetered', wiki: 'Taqsim', text: 'Music with no steady beat, which the player shapes freely. In Arabic music an unmetered solo introduction is a taqsim.' },

	// ── Keys and scales outside the Western system ──
	{ words: ['maqam'], title: 'Maqam', wiki: 'Arabic_maqam', text: 'The Arabic system of melodic modes. Each maqam has its own scale, including notes between Western semitones, and its own typical phrases and mood.' },
	{ words: ['bayati'], title: 'Bayati', wiki: 'Bayati_(maqam)', text: 'One of the most common Arabic maqams. Its second note is lowered by about a quarter tone, a sound Western minor scales cannot play.' },
	{ words: ['dadra taal', 'dadra'], title: 'Dadra', wiki: 'Dadra', text: 'A light six-beat rhythmic cycle (3+3) in Hindustani music, and the name of a light-classical song style sung in it.' },
	{ words: ['taal', 'tala'], title: 'Taal', wiki: 'Tala_(music)', text: 'A rhythmic cycle in Indian classical music: a fixed number of beats, grouped and accented in a set way, that repeats throughout a piece.' },
	{ words: ['hindustani light-classical', 'hindustani'], title: 'Hindustani music', wiki: 'Hindustani_classical_music', text: 'The classical music of North India, built on raga (melody) and taal (rhythm). Light-classical forms such as thumri and dadra are shorter, more romantic songs.' },
	{ words: ['drone'], title: 'Drone', wiki: 'Drone_(music)', text: 'A note or chord held continuously under the music, like the hum of a tanpura or bagpipe.' },

	// ── Instruments ──
	{ words: ['upright bass'], title: 'Upright bass', wiki: 'Double_bass', text: 'The double bass: the largest string instrument, played standing. In jazz it is usually plucked, giving a warm, round tone.' },
	{ words: ['brushed drums', 'brushes'], title: 'Brushes', wiki: 'Brush_(percussion)', text: 'Drum sticks made of fanned wires. Swept across the snare they make a soft swish instead of a sharp crack: the classic sound of quiet jazz.' },
	{ words: ['piano trio'], title: 'Piano trio', wiki: 'Jazz_trio', text: 'In jazz, piano, double bass and drums. (In classical music, a piano trio is piano, violin and cello.)' },
	{ words: ['rhodes'], title: 'Rhodes', wiki: 'Rhodes_piano', text: 'An electric piano whose hammers strike metal tines, giving a bell-like, warm, slightly glassy tone. A staple of soul, jazz-funk and neo-soul.' },
	{ words: ['slap bass'], title: 'Slap bass', wiki: 'Slapping_(music)', text: 'Bass guitar played by slapping the strings with the thumb and popping them with a finger: a percussive, snappy sound from funk.' },
	{ words: ['pedal steel'], title: 'Pedal steel guitar', wiki: 'Pedal_steel_guitar', text: 'A guitar laid flat and played with a steel bar, with pedals and knee levers that bend notes. Its gliding, crying sound is the voice of country music.' },
	{ words: ['slide guitar'], title: 'Slide guitar', wiki: 'Slide_guitar', text: 'Guitar played with a glass or metal tube sliding along the strings, so notes glide and wail like a voice. Central to Delta blues.' },
	{ words: ['nylon-string guitar'], title: 'Nylon-string guitar', wiki: 'Classical_guitar', text: 'The classical or Spanish guitar: nylon strings give a softer, rounder tone than steel. Used in bossa nova, flamenco and Latin pop.' },
	{ words: ['fingerpicked'], title: 'Fingerpicking', wiki: 'Fingerstyle_guitar', text: 'Guitar played by plucking individual strings with the fingers instead of strumming with a pick, so bass and melody can sound together.' },
	{ words: ['fiddle'], title: 'Fiddle', wiki: 'Fiddle', text: 'A violin, played in folk and country styles: more rhythmic and ornamented, with slides and double stops.' },
	{ words: ['banjo'], title: 'Banjo', wiki: 'Banjo', text: 'A string instrument with a drum-like body, giving a bright, twangy, percussive sound heard in bluegrass and country.' },
	{ words: ['accordion'], title: 'Accordion', wiki: 'Accordion', text: 'A squeezebox: bellows push air through reeds while buttons or keys pick the notes. The sound of French musette and many folk traditions.' },
	{ words: ['cello'], title: 'Cello', wiki: 'Cello', text: 'A large bowed string instrument played seated, with a deep, singing tone close to the human voice.' },
	{ words: ['alto saxophone'], title: 'Alto saxophone', wiki: 'Alto_saxophone', text: 'A mid-sized saxophone with a bright, agile, singing tone, common in jazz, funk and 1980s pop solos.' },
	{ words: ['congas'], title: 'Congas', wiki: 'Conga', text: 'Tall Afro-Cuban hand drums, played in pairs or threes, giving the warm, melodic tumbao groove of salsa and rumba.' },
	{ words: ['timbales'], title: 'Timbales', wiki: 'Timbales', text: 'Two shallow metal-shelled drums with cowbells, played with sticks: the sharp fills and rim clicks in salsa.' },
	{ words: ['montuno'], title: 'Montuno', wiki: 'Montuno', text: 'A repeated, syncopated piano pattern locked to the clave, which drives salsa and son. Also the lively section where the lead singer improvises over the coro.' },
	{ words: ['coro'], title: 'Coro', wiki: 'Salsa_music', text: 'Spanish for chorus: the backing singers in salsa who repeat a short refrain while the lead singer improvises in between.' },
	{ words: ['mambo'], title: 'Mambo section', wiki: 'Mambo_(music)', text: 'In salsa, an instrumental section where the horns play interlocking riffs over the band, building the song to its peak.' },
	{ words: ['oud'], title: 'Oud', wiki: 'Oud', text: 'A short-necked, fretless lute with a round, pear-shaped body: the central instrument of Arabic music, with a warm, woody tone.' },
	{ words: ['qanun'], title: 'Qanun', wiki: 'Qanun_(instrument)', text: 'A large flat zither laid on the lap and plucked with picks on the fingers. Small levers retune strings for the quarter tones of each maqam.' },
	{ words: ['riqq'], title: 'Riqq', wiki: 'Riq', text: 'A small Arabic tambourine with a fish-skin head and pairs of brass jingles, which keeps the rhythm with crisp, detailed patterns.' },
	{ words: ['bağlama', 'baglama', 'saz'], title: 'Bağlama', wiki: 'Bağlama', text: 'The Turkish long-necked lute (also called saz), with a bright, ringing tone, central to Anatolian folk music.' },
	{ words: ['davul'], title: 'Davul', wiki: 'Davul', text: 'A large double-headed drum from Turkey and the Balkans, played with a heavy stick on one side and a thin switch on the other: the loud heart of village celebrations.' },
	{ words: ['harmonium'], title: 'Harmonium', wiki: 'Harmonium', text: 'A small keyboard instrument where a hand-pumped bellows blows air through reeds. In Indian music it follows and supports the singer.' },
	{ words: ['tabla'], title: 'Tabla', wiki: 'Tabla', text: 'A pair of North Indian hand drums, a small high one and a larger bass one, that can bend pitch and play intricate rhythmic syllables.' },
	{ words: ['tanpura'], title: 'Tanpura', wiki: 'Tanpura', text: 'A long-necked string instrument that only plays a shimmering drone, giving the singer a constant reference pitch.' },
	{ words: ['808s', '808'], title: '808', wiki: 'Roland_TR-808', text: 'The Roland TR-808 drum machine, and especially its long, booming bass drum, tuned like a bass line: the foundation of trap and much hip-hop.' },
	{ words: ['drum machine'], title: 'Drum machine', wiki: 'Drum_machine', text: 'An electronic instrument that plays programmed drum patterns with perfectly steady timing: the sound of electro, house and techno.' },
	{ words: ['bass sequence'], title: 'Sequencer', wiki: 'Music_sequencer', text: 'A device that plays a programmed pattern of notes in a loop. A sequenced bass line repeats with machine-like precision.' },
	{ words: ['synth pads'], title: 'Synth pad', wiki: 'Synth_pad', text: 'Soft, sustained synthesizer chords that fill the background like a cushion of sound.' },
	{ words: ['synth stab'], title: 'Stab', wiki: 'Orchestra_hit', text: 'A short, punchy chord hit, cut off sharply. Synth stabs are a hallmark of house and techno.' },
	{ words: ['sub bass'], title: 'Sub-bass', wiki: 'Sub-bass', text: 'The very lowest bass, below about 60 Hz: felt as much as heard, especially on club speakers.' },
	{ words: ['field recordings'], title: 'Field recording', wiki: 'Field_recording', text: 'Sounds recorded outside a studio, such as rain, birds, streets or voices, used as part of the music.' },

	// ── Voices and vocal style ──
	{ words: ['harsh vocals', 'screamed'], title: 'Harsh vocals', wiki: 'Harsh_vocals', text: 'Screamed or growled singing used in metal and hardcore. Done well, it is controlled and the words stay intelligible.' },
	{ words: ['runs'], title: 'Runs', wiki: 'Melisma', text: 'Quick strings of notes sung on one syllable (melisma), the decorative flourishes of soul and R&B singers.' },
	{ words: ['ad-libs'], title: 'Ad-libs', wiki: 'Ad_lib', text: 'Improvised extra words, cries and phrases a singer adds around the main melody.' },
	{ words: ['internal rhymes'], title: 'Internal rhyme', wiki: 'Internal_rhyme', text: 'Rhymes within a line rather than only at the ends of lines: a mark of skilled rap writing.' },
	{ words: ['flows', 'flow'], title: 'Flow', wiki: 'Flow_(music)', text: 'How a rapper rides the beat: rhythm, speed, pauses and where the rhymes fall.' },
	{ words: ['alto'], title: 'Alto', wiki: 'Alto', text: 'The lower female voice (also the second-highest choir part): darker and fuller than a soprano.' },

	// ── Genres ──
	{ words: ['minimal techno'], title: 'Minimal techno', wiki: 'Minimal_techno', text: 'A stripped-down form of techno: few sounds, lots of repetition and small changes over time, so tiny details become hypnotic.' },
	{ words: ['techno'], title: 'Techno', wiki: 'Techno', text: 'Electronic dance music born in 1980s Detroit: a steady four-on-the-floor beat around 120–140 BPM, machine rhythms and repetition.' },
	{ words: ['ambient'], title: 'Ambient', wiki: 'Ambient_music', text: 'Music made for atmosphere rather than beat or song, slowly unfolding textures you can listen to closely or let fade into the background. Brian Eno named it.' },
	{ words: ['house'], title: 'House', wiki: 'House_music', text: 'Dance music from 1980s Chicago: four-on-the-floor kick around 120–128 BPM, off-beat hi-hats, piano chords and soulful vocals.' },
	{ words: ['dance-pop'], title: 'Dance-pop', wiki: 'Dance-pop', text: 'Pop songs built for the dance floor: club beats under catchy, chorus-driven songwriting.' },
	{ words: ['liquid drum and bass', 'drum and bass'], title: 'Liquid drum and bass', wiki: 'Liquid_funk', text: 'A smooth, melodic style of drum and bass: fast breakbeats around 170–175 BPM under warm chords, deep sub bass and soulful vocals.' },
	{ words: ['electroclash'], title: 'Electroclash', wiki: 'Electroclash', text: 'Early-2000s electronic music mixing 1980s synth-pop and electro with punk attitude: cold drum machines, analog synths and deadpan vocals.' },
	{ words: ['boom-bap', 'boom bap'], title: 'Boom bap', wiki: 'Boom_bap', text: 'The classic 1990s East Coast hip-hop sound, named after its hard kick (boom) and snare (bap): sampled loops, dusty drums and lyric-focused rap.' },
	{ words: ['trap beat', 'trap'], title: 'Trap', wiki: 'Trap_music', text: 'Hip-hop from the US South with booming 808 bass, rapid-fire hi-hats and sparse, dark melodies, usually felt in half time.' },
	{ words: ['neo-soul'], title: 'Neo-soul', wiki: 'Neo_soul', text: 'Soul music from the late 1990s on, mixing classic soul with jazz chords and hip-hop grooves (Erykah Badu, D’Angelo).' },
	{ words: ['salsa'], title: 'Salsa', wiki: 'Salsa_music', text: 'Latin dance music from New York’s Puerto Rican and Cuban communities, built on son clave, piano montunos, brass and lively percussion.' },
	{ words: ['reggaeton'], title: 'Reggaeton', wiki: 'Reggaeton', text: 'Latin urban music from Puerto Rico built on the dembow rhythm, mixing hip-hop, dancehall and Latin pop.' },
	{ words: ['bossa nova'], title: 'Bossa nova', wiki: 'Bossa_nova', text: 'Brazilian music from the late 1950s that blends samba rhythm with jazz harmony: soft voice, nylon-string guitar and gentle syncopation.' },
	{ words: ['chanson'], title: 'Chanson', wiki: 'Chanson', text: 'The French song tradition where the lyrics come first: poetic, story-telling songs, often with accordion and acoustic instruments (Piaf, Brel).' },
	{ words: ['city pop'], title: 'City pop', wiki: 'City_pop', text: 'Polished Japanese pop from the late 1970s and 1980s, influenced by funk, soft rock and jazz: bright, urban and upbeat.' },
	{ words: ['k-pop'], title: 'K-pop', wiki: 'K-pop', text: 'South Korean pop: highly produced songs that switch styles within a track, group vocals and raps, and a dance break for the choreography.' },
	{ words: ['mandopop'], title: 'Mandopop', wiki: 'Mandopop', text: 'Pop music sung in Mandarin Chinese, from Taiwan, mainland China and beyond. Its ballads are known for piano, strings and big emotional choruses.' },
	{ words: ['indie pop'], title: 'Indie pop', wiki: 'Indie_pop', text: 'Melodic pop with a homemade or guitar-band feel, more modest and personal than mainstream pop.' },
	{ words: ['pop rock'], title: 'Pop rock', wiki: 'Pop_rock', text: 'Rock with guitars and live drums but pop songwriting: catchy hooks and big choruses.' },
	{ words: ['punk rock'], title: 'Punk rock', wiki: 'Punk_rock', text: 'Fast, loud, raw rock from the mid-1970s: short songs, simple chords and attitude over polish.' },
	{ words: ['metalcore'], title: 'Metalcore', wiki: 'Metalcore', text: 'A blend of heavy metal and hardcore punk: screamed verses, sung choruses, tight riffs and heavy breakdowns.' },
	{ words: ['progressive metal'], title: 'Progressive metal', wiki: 'Progressive_metal', text: 'Heavy metal with the ambition of progressive rock: odd time signatures, long complex songs and virtuoso playing.' },
	{ words: ['progressive rock'], title: 'Progressive rock', wiki: 'Progressive_rock', text: 'Rock from the late 1960s on that borrows from classical and jazz: long forms, odd meters and complex arrangements.' },
	{ words: ['traditional country'], title: 'Traditional country', wiki: 'Country_music', text: 'Country music in its older style: fiddle, pedal steel and acoustic guitar, plain story-telling and a twang in the voice.' },
	{ words: ['acoustic blues'], title: 'Acoustic blues', wiki: 'Country_blues', text: 'Blues played on acoustic guitar, often solo, in the tradition of the Mississippi Delta: slide guitar, a shuffle and twelve-bar verses.' }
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
	return {
		title: name,
		wiki: wikiName,
		text: `A key whose home note is ${letter.toUpperCase()}${a}, built on the ${minor ? 'minor' : 'major'} scale. ${minor ? 'Minor keys tend to sound darker, sadder or more dramatic than major ones.' : 'Major keys tend to sound brighter and more settled than minor ones.'}`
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
	return { title: `${n}/${d} time`, wiki: 'Time_signature', text: `A time signature: ${n} ${unit} in each bar.${extra}` };
}

function bpmTerm(n: number): MusicTerm {
	const feel = n < 80 ? 'slow' : n < 105 ? 'relaxed to moderate' : n < 135 ? 'the typical range of pop and dance music' : n < 160 ? 'fast' : 'very fast, as in drum and bass';
	return { title: `${n} BPM`, wiki: 'Tempo', text: `Tempo in beats per minute: how fast the pulse goes. ${n} BPM is ${feel}.` };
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
