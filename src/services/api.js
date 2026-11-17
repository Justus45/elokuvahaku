// hakee elokuvia TVMaze API:sta
export const searchMovies = async (query) => {
    if (!query.trim()) return []; //tyhjä hakukenttä palauttaa tyhjän taulukon

    //virheenkäsittely fetch-pyynnölle
    try {
        // Käytetään globalThis.fetch, jotta voidaan käyttää fetch-funktiota globaalisti
        const response = await globalThis.fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
            throw new Error('Verkkovirhe tai rajapintaa ei löytynyt.'); //virheenkäsittely, jos pyyntö epäonnistuu
        }
        const data = await response.json(); //Muuttaa vastauksen JSON-mutooon
        // Muokkaa dataa, jotta se sisältää vain tarvittavat tiedot
        return data.map(item => ({
            id: item.show.id,
            title: item.show.name,
            summary: item.show.summary ? item.show.summary.replace(/<[^>]*>?/gm, '') : 'Ei kuvausta saatavilla.',
            image: item.show.image?.medium || 'https://via.placeholder.com/210x295?text=Ei+kuvaa',
            genres: item.show.genres || [],
            rating: item.show.rating?.average || 'Ei saatavilla arvosanaa',
            premiered: item.show.premiered ? item.show.premiered.substring(0, 4) : 'Ei saatavilla ensi-iltaa'
        }));
    } catch (error) {
        console.error('Virhe haettaessa elokuvia:', error); //tulostaa virheen konsoliin
        return [];
    }
};