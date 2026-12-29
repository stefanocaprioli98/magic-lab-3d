# Magic Lab 3D

Simulatore di Magic in 3D, formato **Modern**, contro il computer. Si gioca nel browser, da PC e da telefono, in verticale e in orizzontale:

**https://stefanocaprioli98.github.io/magic-lab-3d/**

Le novità di ogni versione sono in [CHANGELOG.md](CHANGELOG.md).

## Cosa c'è

| Sezione | Stato |
|---|---|
| Partita completa contro il computer | fatta (0.1) |
| Sala dei mazzi: ricerca, costruzione, importazione da testo o file (.txt, .json, .dek, .csv), mazzo steso in 3D | fatta (0.2) |
| Account con email: mazzi sincronizzati tra i dispositivi | fatto (0.2) |
| Arene di Ravnica, Innistrad e Zendikar | fatte (0.3) |
| Santuario: stanza del menu in 3D, con le opzioni | fatta (0.3) |
| Arene di Kamigawa e Tarkir: tutti i portali aperti | fatte (0.4) |
| Fasi del turno in vista, con guida | fatta (0.5) |
| Scelta dell'arena dopo i mazzi, con animazione d'ingresso | fatta (0.7) |
| Duello leggibile: ritmo lento e 2x, zoom, segnalini, cronologia, musica | fatto (0.7) |
| Versioni alternative delle carte | fatte (0.7) |
| Musica del menu, effetti sonori e tre volumi | fatti (0.8) |
| Cinque brani nei duelli, avanti e indietro; scambio dei mazzi con le mani di scheletro | fatti (0.11) |
| Mazzi distesi sul tavolo del menu, visti dall'alto, con la carta in cima a scelta | fatti (0.9) |
| Storm, mana per colore, pila numerata, luce della priorità, avvisi delle abilità innescate, varco dell'esilio | fatti (0.10) |
| Ambiente a scelta: ora, cielo, nebbia, magia | fatto (0.14) |
| Arene di Theros, Amonkhet e New Phyrexia, menu con otto portali | fatte (0.15) |
| Santuario in cima alla torre: luna, finestre, galleria e sala dei portali | fatto (0.17) |
| Affacciarsi alle finestre: monti, castello, villaggio e neve | fatto (0.18) |
| Luci vere e camini fuori dalle finestre, disegno più leggero, contatore dei fotogrammi | fatto (0.19) |
| Un drago in volo fuori dalle finestre, libro delle impostazioni inciso, log dei replay da leggere sul posto | fatti (0.34) |
| Ciclo giorno e notte con sole e ombre in movimento (dalle impostazioni si può fissare la notte), neve a momenti | fatti (0.35) |
| Drago scolpito a squame e corna, con ali vere, occhi accesi e battito realistico | fatto (0.46) |
| Paladino di guardia accanto alla grata, che si alza quando si va ai portali | fatto (0.39) |
| CPU che prova le mosse in partite immaginate prima di scegliere | fatta (0.42) |
| Castello, cappella e villaggio in vera geometria, monti nitidi su tutta la vista, portali visibili in fondo alla galleria di giorno | fatti (0.36) |
| Campi di gioco scolpiti in ogni arena | fatti (0.13) |
| Pila spiegata: ordine, effetti, bersagli con le frecce | fatta (0.12) |
| Segnalini a numero, dorso ufficiale, colori del turno | fatti (0.11.1) |
| Replay dei duelli negli specchi della libreria, mazzi nello scrigno | fatti (0.16) |
| Coppia di mazzi della sfida sincronizzata con l'account | fatta (0.16) |
| Amici con codice e richiesta, online e offline | fatto (0.50) |
| Carte da inclinare con il dito, menu più leggero sul telefono | fatti (0.16) |
| Uso offline | da fare |

## Come si gioca
- Dal Santuario premi «Duella»: scegli il tuo mazzo e quello dell'avversario (CPU). Poi percorri la galleria fino alla sala degli otto portali (un tocco accelera il cammino) e scegli l'arena, o lascia che decida la sorte, ed entri.
- «Mazzi» porta allo scrigno: toccalo per aprirlo, poi tocca un mazzo per aprirlo, giocarlo o modificarlo. Le carte di ogni mazzo si vedono a griglia o a elenco, e toccandone una si ingrandisce: trascina il dito (o il mouse) per inclinarla. Da lì «Cambia versione» sceglie un'altra illustrazione. «Carta in cima» sceglie quale carta si vede sul mazzo, sul tavolo e nello scrigno. «Bustine», mentre si modifica un mazzo, sceglie il dorso delle sue carte. «Impostazioni» porta al camino: tocca il tomo tra le fiamme.
- «Impostazioni» porta al camino: il tomo apre le impostazioni, il grammofono fa scegliere la musica del castello. Si possono aggiungere canzoni proprie: restano solo su quel dispositivo.
- «Replay» porta alla libreria: ogni specchio è un duello giocato. Toccalo e premi «Guarda» per rivederlo, avanti e indietro. «Log» apre subito il registro scritto di tutto quello che è successo. Restano gli ultimi 32 duelli, solo sul dispositivo dove li hai giocati; se esci prima della fine scegli tu se salvarlo, e un duello interrotto chiudendo la pagina non si salva. Nel replay puoi mettere in pausa, andare avanti e indietro di un passo o di un turno, mostrare la mano dell’avversario, salvare il log dettagliato (.txt) ed esportare il video (mp4).
- Durante il duello: «2x» raddoppia la velocità, «Cronologia» elenca le mosse turno per turno, «Musica ON/OFF» accende o spegne la musica, ⏮ e ⏭ cambiano brano. Il menu ☰ ha «Musica e volumi» (con il titolo e la barra per spostarsi nel brano), «Termina duello» e «Torna alla home». Sul telefono tutti questi tasti stanno dentro il menu ☰.
- Lingua delle carte: italiano o inglese, dalle impostazioni o dal menu ☰ del duello. Nomi, testi e immagini italiani vengono da [Scryfall](https://scryfall.com); le regole girano sempre in inglese dietro le quinte. Circa il 93% delle carte Modern ha una scansione italiana, ma una metà è sfocata: per queste e per quasi tutte quelle senza scansione il gioco ricompone la carta sulla stampa inglese con nome, tipo e testo italiani.
- Per avvicinarti al tavolo usa la rotella, due dita, il doppio tocco o i tasti + e −. Con il mouse, passa su una carta per leggerla in grande.
- I planeswalker entrano da un portale che cambia col colore della carta. Per accorciare la scena tocca il tavolo.
- «Danno possibile», sul tavolo, dice quanto danno faresti attaccando in questo turno se l'avversario non bloccasse.
- La barra in alto mostra la fase del turno, con il nome inglese: toccala per la spiegazione.
- Le carte che puoi usare si illuminano: toccane una e accanto compaiono i tasti («Lancia», «Attiva»…), oppure trascinala dalla mano al tavolo. Per leggerla in grande tieni premuto, o tocca «Leggi la carta». Se il costo ha una X, il valore lo scegli tu.
- Per i bersagli tocca la creatura o il riquadro del giocatore.
- Il gioco salta i momenti in cui di solito non c'è nulla da fare; «Fermati a ogni passo», nel menu in alto a destra, li mostra tutti.
- «Decidi tu» lascia una scelta al computer.

## Account e dati
- L'accesso usa lo stesso account di Duelist Lab 3D (Firebase). La registrazione libera non c'è: gli account li crea chi gestisce il progetto dalla console Firebase (Authentication → Users → Add user). Per impedirla anche fuori dal sito, in Authentication → Settings → User actions va tolta la spunta a «Enable create (sign-up)».
- Con l'account si sincronizzano i mazzi, le versioni delle carte e i due mazzi scelti per la sfida: tra due dispositivi vale la scelta più recente. I replay restano sul dispositivo.
- Amici: solo chi sceglie un soprannome compare, e solo agli amici accettati. Nel database stanno soprannome, codice e ora dell'ultimo segnale (raccolte `mlabCodici`, `mlabPresenza`, `mlabLegami`); servono le regole di Firestore per queste tre raccolte.
- I mazzi stanno nella sezione `users/<id utente>/mlab`, separata dai dati di Duelist Lab.
- Le password le gestisce Firebase: il sito non le salva e non sono in questo repository.
- I valori `FIREBASE` nei file delle arene identificano il progetto e sono pubblici per natura: la protezione dei dati sta nelle regole di Firestore.

## Com'è fatto
- `index.html`, `stanza.js`: il Santuario.
- `gioca.html` con `ravnica.js`, `kamigawa.js`, `innistrad.js`, `tarkir.js`, `zendikar.js`, `theros.js`, `amonkhet.js` o `phyrexia.js`: la partita. Ogni file contiene un'arena più il gioco, la sala dei mazzi e l'account, uguali in tutte. JavaScript senza framework, [Three.js](https://threejs.org) 0.188.
- `worker.js`, `motore.wasm.gz`: motore di regole [phase-rs](https://github.com/phase-rs/phase), in un processo separato.
- `indice.json.gz`: archivio per la ricerca. `carte.bin`: dati delle carte per il motore, a blocchi; si aprono solo quelli dei mazzi in uso.
- `mazzi.json`: mazzi pronti. `formato.json`: regole del Modern.
- `lib/`: Three.js e Firebase in locale. `assets/`: modelli e texture.

## Limiti noti
- Circa una carta Modern su dieci ha effetti che il motore non copre del tutto: nella sala dei mazzi è segnata «Incompleta».
- Il computer gioca peggio con i mazzi combo.
- Nel match unico la side non esiste: le carte che pescano «da fuori dalla partita» la trovano solo al meglio di tre.
- Le carte si possono avere in italiano o in inglese dalle impostazioni; quelle mai stampate in italiano, o con cornici speciali, restano in inglese. Serve internet per le immagini.

## Provarlo in locale
`python -m http.server`, poi http://localhost:8000.

## Crediti
Vedi [CREDITI.md](CREDITI.md).

Progetto amatoriale non ufficiale, non approvato né sostenuto da Wizards of the Coast. Magic: The Gathering e le immagini delle carte sono © Wizards of the Coast. Immagini e ricerca da [Scryfall](https://scryfall.com).
