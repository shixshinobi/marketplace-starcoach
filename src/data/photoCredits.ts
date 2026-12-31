/** Where a sample photo comes from. Every one of them was cut and made smaller. */
export type PhotoCredit = {
  title: string;
  author: string;
  licence: string;
  licenceUrl?: string;
  source: string;
};

/** By photo id: the file name in `public/photos` without its size. */
export const PHOTO_CREDITS = {
  "garlic-pickle": {
    title: "Pickled garlic - Massachusetts",
    author: "Daderot",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source: "https://commons.wikimedia.org/wiki/File:Pickled_garlic_-_Massachusetts.jpg",
  },
  "mixed-pickle": {
    title: "GiardinieraSpicy",
    author: "Antonio Cavallo",
    licence: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:GiardinieraSpicy.JPG",
  },
  "fruit-leather": {
    title: "Pistil kumbulle",
    author: "Rrezjaediellit",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Pistil_kumbulle.jpg",
  },
  sohan: {
    title: "Sohan (confectionery) 07",
    author: "Mostafameraji",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source: "https://commons.wikimedia.org/wiki/File:Sohan_(confectionery)_07.jpg",
  },
  gaz: {
    title: "Gaz Candy From Iran",
    author: "Sidster",
    licence: "CC BY-SA 2.5",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.5",
    source: "https://commons.wikimedia.org/wiki/File:Gaz_Candy_From_Iran.jpg",
  },
  "walnut-cookies": {
    title: "5-25-2025 Earl grey cookies with extra orange rind - 002",
    author: "Wheeler Cowperthwaite",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    source: "https://commons.wikimedia.org/wiki/File:5-25-2025_Earl_grey_cookies_with_extra_orange_rind_-_002.jpg",
  },
  medallion: {
    title: "Scoeifashion",
    author: "Goodtimeme01",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Scoeifashion.jpg",
  },
  "brass-earrings": {
    title: "00860007970009 C1C1",
    author: "Colorplash52",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:00860007970009_C1C1.jpg",
  },
  "filigree-pendant": {
    title: "Another variant of Joth, a traditional silver pin of Kullu Cap",
    author: "SpeakingArch",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Another_variant_of_Joth,_a_traditional_silver_pin_of_Kullu_Cap.jpg",
  },
  "turquoise-dish": {
    title: "2017-11-16-BMP Bowl-5636",
    author: "Superbass",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:2017-11-16-BMP_Bowl-5636.jpg",
  },
  "blue-mug": {
    title: "Berlinwohnung 03.01.2014 13-23-04",
    author: "Dirk Ingo Franke",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Berlinwohnung_03.01.2014_13-23-04.JPG",
  },
  "glazed-jug": {
    title: "Green glazed jug Derby",
    author: "Andy Mabbett",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    source: "https://commons.wikimedia.org/wiki/File:Green_glazed_jug_Derby.jpg",
  },
  "blue-kilim": {
    title: "31-korce-carpet-wreath-held-arm-artiesa",
    author: "EnnioMorricone66",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:31-korce-carpet-wreath-held-arm-artiesa.jpg",
  },
  "orange-kilim": {
    title: "Kilim1",
    author: "MZWDR",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Kilim1.jpg",
  },
  "striped-kilim": {
    title: "Ali MTM",
    author: "Kasravi",
    licence: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Ali_MTM.jpg",
  },
  "red-termeh": {
    title: "Farwayart-Ethnic-woven-pillow-cover3",
    author: "Sr3207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Farwayart-Ethnic-woven-pillow-cover3.jpg",
  },
  "green-termeh": {
    title: "Farwayart-handwoven-Termeh-pillow",
    author: "Sr3207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Farwayart-handwoven-Termeh-pillow.jpg",
  },
  "blue-termeh": {
    title: "Persian-Termeh-textile",
    author: "Sr3207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Persian-Termeh-textile.jpg",
  },
  "walnut-spoon": {
    title: "32882828502 Jpg (201469393)",
    author: "Melita Kyle",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:32882828502_Jpg_(201469393).jpeg",
  },
  "leather-wallet": {
    title: "Aarong leather wallet",
    author: "Nafis Fuad Ayon",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Aarong_leather_wallet.jpg",
  },
  "wood-bowl": {
    title: "Bol casse-noix",
    author: "Lionel Allorge",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:Bol_casse-noix.jpg",
  },
  "khatam-board": {
    title: "Persian Backgammon board made in Khatam technique",
    author: "Nikos Kitsakis",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Persian_Backgammon_board_made_in_Khatam_technique.jpg",
  },
  "khatam-sugar-bowl": {
    title: "Khatam Kari",
    author: "MRG90",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Khatam_Kari.JPG",
  },
  "copper-pots": {
    title: "166 Palau del Rei Sanç (Valldemossa), atuells d'aram",
    author: "Enric",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:166_Palau_del_Rei_San%C3%A7_(Valldemossa),_atuells_d%27aram.jpg",
  },
  // These four are lent to a سازنده who only wants to try the form.
  "sample-bowl": {
    title: "Light green ceramic bowl 1",
    author: "W.carter",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Light_green_ceramic_bowl_1.jpg",
  },
  "sample-ring": {
    title: "2 silver and mokume rings",
    author: "Mauro Cateb",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://commons.wikimedia.org/wiki/File:2_silver_and_mokume_rings..jpg",
  },
  "sample-embroidery": {
    title: "Mirror-embroidered-pillow4",
    author: "Sr3207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Mirror-embroidered-pillow4.jpg",
  },
  "sample-jam": {
    title: "Jam and toast",
    author: "Harry Wood",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source: "https://commons.wikimedia.org/wiki/File:Jam_and_toast.jpg",
  },
} as const satisfies Record<string, PhotoCredit>;

export type PhotoId = keyof typeof PHOTO_CREDITS;
export type SamplePhotoId = Extract<PhotoId, `sample-${string}`>;
