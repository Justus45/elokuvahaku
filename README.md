Elokuvahaku on reactia ja tailwind css käyttävä verkkosovellus, jonka avulla käyttäjä pystyy etsimään elokuvia ja sarjoja reaaliaikaisesti, suodattaa tuloksia sekä tallentamaan omat suosikkinsa.
Käytetyt frontend ratkaisut:
Sovellus on rakennettu käyttäen reactia (vite). Käyttöliittymän tyylittelyssä sekä responsiivisuudessa olen hyödyntänyt tailwind css v4- kirjastoa. Sovelluksen tilanhallinta on toteutettu käyttämällä reactin omia hookkeja (useState, useEffect, useMemo). Käyttäjän suosikkilista tallentuu selaimen paikalliseen muistiin, jolloin valinnat eivät katoa, vaikka sivusto päivitettäisiin.

Miten käyttäjä on vuorovaikutuksessa sovelluksen kanssa:
Käyttäjä voi hakea elokuvia ja sarjoja kirjoittamalla tekeleen nimen hakukenttään tai klikkaamalla valmiita pikanappeja. Hakutuloksia pystyy suodattamaan dynaamisesti genren ja julkaisuvuoden mukaan halutessaan, jolloin sivusto tulostaa vaihtoehdot, jotka ovat läpäisseet suodatuksen.. Elokuvakorteissa olevista sydänpainikkeista käyttäjä voi lisätä kyseisen elokuvan suosikit-listalle. Elokuvan voi myös poistaa suosikeista painamalla sydäntä uudestaan. Elokuvaa klikatessa, se avaa ikkunan, josta näkee elokuvan tai sarjan kuvauksen ja muut tiedot.

Linkittyminen kurssin oppimistavoitteisiin:
Sovellus toimii selaimessa, joka hakee tiedot apista:
https://www.tvmaze.com/api#show-search
HTTP-pyyntöjen avulla ja käsittelee vastauksena saadun JSON-datan. 
Käyttöliittymä mukautuu eri ruutukokoihin tailwind css:n grid -ja flexbox ratkaisujen avulla. 
Sovellus antaa käyttäjälle välitöntä visuaalista palautetta esimerkiksi latausanimaatioiden ja hover-efektien avulla, jotta käyttäjä tietää että sivusto toimii.
Sovellus on jäsennelty selkeiksi ja toiminnalliseksi kokonaisuudeksi. Suodatuslogiikka on optimoitu UseMemo-hookilla, joka mahdollistaa sovelluksen nopeamman käytön.
Tiedonhaku on toteutettu asynkronisella JavaScriptillä (async/await ja fetch api). API on sijoitettu erilliseen api.js tiedostoon, jossa rajapinnasta tuleva data siivotaan esimerkiksi HTML-tageista ennen näyttämistä.

Projektin kehityksessä on käytetty Git-versiohallintaa

<img width="1891" height="902" alt="Näyttökuva 2026-11-17 183533" src="https://github.com/user-attachments/assets/c293e846-2b25-4257-8779-e66a1db30942" />
