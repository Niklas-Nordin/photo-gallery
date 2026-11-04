<?php

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Content-Type: application/json; charset=utf-8');

$publicPath = __DIR__ . '/public';

$allowedExtensions = [
    'jpg',
    'jpeg',
    'png',
    'webp',
    'gif'
];


/*
|--------------------------------------------------------------------------
| Hjälpfunktioner
|--------------------------------------------------------------------------
*/


// Gör om mappnamn till snygga visningsnamn
//
// Exempel:
// Diving_Dalarö
//        ↓
// Diving Dalarö
function formatName($name) {

    return ucwords(
        str_replace(['_', '-'], ' ', $name)
    );

}


// Skapar en URL-vänlig slug.
//
// Exempel:
// Diving_Dalarö
//        ↓
// Diving-Dalaro
function createSlug($name) {

    // Byt ut svenska tecken
    $name = str_replace(
        ['å', 'ä', 'ö', 'Å', 'Ä', 'Ö'],
        ['a', 'a', 'o', 'A', 'A', 'O'],
        $name
    );

    // Underscore blir bindestreck
    $name = str_replace('_', '-', $name);

    // Mellanslag blir bindestreck
    $name = preg_replace('/\s+/', '-', $name);

    // Ta bort övriga tecken som inte passar i slug
    $name = preg_replace('/[^a-zA-Z0-9-]/', '', $name);

    // Om flera bindestreck hamnar efter varandra
    $name = preg_replace('/-+/', '-', $name);

    // Ta bort bindestreck i början/slutet
    return trim($name, '-');
}


// Kontrollera om en fil är en tillåten bild
function isAllowedImage($filename, $allowedExtensions) {

    $extension = strtolower(
        pathinfo($filename, PATHINFO_EXTENSION)
    );

    return in_array(
        $extension,
        $allowedExtensions,
        true
    );
}


// Hämtar alla bilder från ett album
function getImages(
    $thumbnailPath,
    $largePath,
    $category,
    $albumFolder,
    $allowedExtensions
) {

    $images = [];

    foreach (scandir($thumbnailPath) as $image) {

        if ($image === '.' || $image === '..') {
            continue;
        }


        // Bara tillåtna bildformat
        if (!isAllowedImage($image, $allowedExtensions)) {
            continue;
        }


        $largeImagePath = $largePath . '/' . $image;


        // Large-bilden måste finnas
        if (!is_file($largeImagePath)) {
            continue;
        }


        $images[] = [

            'name' => $image,

            'thumbnail' =>
                "/public/$category/$albumFolder/images/thumbnails/$image",

            'large' =>
                "/public/$category/$albumFolder/images/large/$image"
        ];
    }


    return $images;
}

// Hämtar den senaste ändringstiden bland albumets bildfiler.
function getLatestImageTimestamp($images, $thumbnailPath, $largePath) {
    $latestTimestamp = 0;

    foreach ($images as $image) {
        $thumbnailFile = $thumbnailPath . '/' . $image['name'];
        $largeFile = $largePath . '/' . $image['name'];

        if (is_file($thumbnailFile)) {
            $latestTimestamp = max(
                $latestTimestamp,
                filemtime($thumbnailFile)
            );
        }

        if (is_file($largeFile)) {
            $latestTimestamp = max(
                $latestTimestamp,
                filemtime($largeFile)
            );
        }
    }

    return $latestTimestamp;
}


/*
|--------------------------------------------------------------------------
| Läs query-parametrar
|--------------------------------------------------------------------------
*/

$category = $_GET['category'] ?? null;
$album = $_GET['album'] ?? null;
$latest = $_GET['latest'] ?? null;
$search = $_GET['search'] ?? null;


/*
|--------------------------------------------------------------------------
| Global sökning efter kategorier och album
| GET /gallery-api/?search=dalarö
|--------------------------------------------------------------------------
*/

if ($search !== null) {
    $searchTerm = trim($search);

    $matchedCategories = [];
    $matchedAlbums = [];

    $normalizeSearch = function ($value) {
        $value = mb_strtolower($value, 'UTF-8');

        return str_replace(
            ['å', 'ä', 'ö'],
            ['a', 'a', 'o'],
            $value
        );
    };

    $normalizedTerm = $normalizeSearch($searchTerm);

    if ($searchTerm !== '') {
        foreach (scandir($publicPath) as $categoryName) {
            if ($categoryName === '.' || $categoryName === '..') {
                continue;
            }

            $categoryPath = $publicPath . '/' . $categoryName;

            if (!is_dir($categoryPath)) {
                continue;
            }

            $categoryDisplayName = formatName($categoryName);

            $categoryMatches = str_contains(
                $normalizeSearch($categoryDisplayName),
                $normalizedTerm
            );

            // Lägg till kategorin om dess namn matchar.
            if ($categoryMatches) {
                $matchedCategories[] = [
                    'name' => $categoryDisplayName,
                    'slug' => $categoryName,
                ];
            }

            foreach (scandir($categoryPath) as $albumName) {
                if ($albumName === '.' || $albumName === '..') {
                    continue;
                }

                $albumPath = $categoryPath . '/' . $albumName;

                if (!is_dir($albumPath)) {
                    continue;
                }

                $thumbnailPath = $albumPath . '/images/thumbnails';
                $largePath = $albumPath . '/images/large';

                if (
                    !is_dir($thumbnailPath) ||
                    !is_dir($largePath)
                ) {
                    continue;
                }

                $images = getImages(
                    $thumbnailPath,
                    $largePath,
                    $categoryName,
                    $albumName,
                    $allowedExtensions
                );

                // Hoppa över album som inte innehåller giltiga bilder.
                if (count($images) === 0) {
                    continue;
                }

                $albumDisplayName = formatName($albumName);

                $albumMatches = str_contains(
                    $normalizeSearch($albumDisplayName),
                    $normalizedTerm
                );

                // Om kategorinamnet matchar ska dess album också
                // kunna hittas genom den globala sökningen.
                if (!$albumMatches && !$categoryMatches) {
                    continue;
                }

                $covers = [];

                foreach (array_slice($images, 0, 4) as $image) {
                    $covers[] = [
                        'name' => $image['name'],
                        'thumbnail' => $image['thumbnail'],
                    ];
                }

                $matchedAlbums[] = [
                    'name' => $albumDisplayName,
                    'slug' => createSlug($albumName),
                    'folder' => $albumName,
                    'categoryName' => $categoryDisplayName,
                    'categorySlug' => $categoryName,
                    'imageCount' => count($images),
                    'covers' => $covers,
                ];
            }
        }
    }

    echo json_encode(
        [
            'categories' => $matchedCategories,
            'albums' => $matchedAlbums,
        ],
        JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
    );

    exit;
}

/*
|--------------------------------------------------------------------------
| 0. GET /gallery-api/?latest=5
|
| Returnerar de 5 senaste albumen (med komplett data och covers)
|--------------------------------------------------------------------------
*/

if ($latest !== null) {
    $allAlbums = [];

    foreach (scandir($publicPath) as $categoryName) {
        if ($categoryName === '.' || $categoryName === '..') continue;
        $categoryPath = $publicPath . '/' . $categoryName;
        if (!is_dir($categoryPath)) continue;

        foreach (scandir($categoryPath) as $albumName) {
            if ($albumName === '.' || $albumName === '..') continue;
            $albumPath = $categoryPath . '/' . $albumName;
            if (!is_dir($albumPath)) continue;

            $imagesPath = $albumPath . '/images';
            $thumbnailPath = $imagesPath . '/thumbnails';
            $largePath = $imagesPath . '/large';

            if (!is_dir($thumbnailPath) || !is_dir($largePath)) continue;

            $images = getImages($thumbnailPath, $largePath, $categoryName, $albumName, $allowedExtensions);

            if (count($images) === 0) continue;

            // Skapa covers (precis som på kategorisidan)
            $covers = [];
            foreach (array_slice($images, 0, 4) as $image) {
                $covers[] = [
                    'name' => $image['name'],
                    'thumbnail' => $image['thumbnail']
                ];
            }

            // Hämta albumets skapelse/ändringstid baserat på mappen eller filerna
            $albumTimestamp = getLatestImageTimestamp(
                $images,
                $thumbnailPath,
                $largePath
            );

            $allAlbums[] = [
                'name' => formatName($albumName),
                'slug' => createSlug($albumName),
                'folder' => $albumName,
                'categorySlug' => $categoryName, // Viktigt för att Next.js ska veta kategorin!
                'imageCount' => count($images),
                'covers' => $covers,
                'timestamp' => $albumTimestamp
            ];
        }
    }

    // Sortera albumen efter tidstämpling (nyast först)
    usort($allAlbums, function ($a, $b) {
        return $b['timestamp'] - $a['timestamp'];
    });

    // Ta de första (t.ex. 5 st)
    $latestAlbums = array_slice($allAlbums, 0, (int)$latest);

    echo json_encode(
        $latestAlbums,
        JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
    );
    exit;
}

/*
|--------------------------------------------------------------------------
| 1. GET /gallery-api/
|
| Returnerar alla kategorier
|--------------------------------------------------------------------------
*/

if ($category === null) {

    $categories = [];


    foreach (scandir($publicPath) as $categoryName) {

        if ($categoryName === '.' || $categoryName === '..') {
            continue;
        }


        $categoryPath = $publicPath . '/' . $categoryName;


        // Bara mappar räknas som kategorier
        if (!is_dir($categoryPath)) {
            continue;
        }


        $covers = [];
        $albums = [];


        /*
        |--------------------------------------------------------------------------
        | Hämta album i kategorin
        |--------------------------------------------------------------------------
        */

        foreach (scandir($categoryPath) as $albumName) {

            if ($albumName === '.' || $albumName === '..') {
                continue;
            }


            $albumPath = $categoryPath . '/' . $albumName;


            // Bara mappar räknas som album
            if (!is_dir($albumPath)) {
                continue;
            }


            $thumbnailPath =
                $albumPath . '/images/thumbnails';

            $largePath =
                $albumPath . '/images/large';


            // Albumet måste ha båda bildmapparna
            if (
                !is_dir($thumbnailPath) ||
                !is_dir($largePath)
            ) {
                continue;
            }


            /*
            |--------------------------------------------------------------------------
            | Hämta bilder
            |--------------------------------------------------------------------------
            */

            $images = getImages(
                $thumbnailPath,
                $largePath,
                $categoryName,
                $albumName,
                $allowedExtensions
            );


            /*
            |--------------------------------------------------------------------------
            | Hoppa över tomma album
            |--------------------------------------------------------------------------
            */

            if (count($images) === 0) {
                continue;
            }


            /*
            |--------------------------------------------------------------------------
            | Lägg till albumet
            |--------------------------------------------------------------------------
            */

            $albums[] = [

                // Det användaren ser
                'name' => formatName($albumName),

                // URL-vänligt namn
                'slug' => createSlug($albumName),

                // Faktiska mappnamnet
                'folder' => $albumName
            ];


            /*
            |--------------------------------------------------------------------------
            | Lägg till max 4 bilder som category covers
            |--------------------------------------------------------------------------
            */

            if (count($covers) < 4) {

                foreach (
                    array_slice(
                        $images,
                        0,
                        4 - count($covers)
                    ) as $image
                ) {

                    $covers[] = [

                        'name' =>
                            $image['name'],

                        'thumbnail' =>
                            $image['thumbnail']
                    ];
                }
            }
        }


        /*
        |--------------------------------------------------------------------------
        | Lägg till kategorin
        |--------------------------------------------------------------------------
        */

        $categories[] = [

            'name' =>
                formatName($categoryName),

            'slug' =>
                $categoryName,

            'albumCount' => 
                count($albums),

            'albums' =>
                $albums,

            'covers' =>
                $covers
        ];
    }


    echo json_encode(
        $categories,
        JSON_UNESCAPED_UNICODE |
        JSON_PRETTY_PRINT
    );

    exit;
}


/*
|--------------------------------------------------------------------------
| Kontrollera att kategorin finns
|--------------------------------------------------------------------------
*/

$categoryPath =
    $publicPath . '/' . $category;


if (!is_dir($categoryPath)) {

    http_response_code(404);

    echo json_encode([
        'error' => 'Category not found'
    ]);

    exit;
}


/*
|--------------------------------------------------------------------------
| 2. GET /gallery-api/?category=Diving
|
| Returnerar alla album i kategorin
|--------------------------------------------------------------------------
*/

if ($album === null) {

    $albums = [];


    foreach (scandir($categoryPath) as $albumName) {

        if (
            $albumName === '.' ||
            $albumName === '..'
        ) {
            continue;
        }


        $albumPath =
            $categoryPath . '/' . $albumName;


        // Bara mappar räknas som album
        if (!is_dir($albumPath)) {
            continue;
        }


        $imagesPath =
            $albumPath . '/images';


        // Albumet måste ha en images-mapp
        if (!is_dir($imagesPath)) {
            continue;
        }


        $thumbnailPath =
            $imagesPath . '/thumbnails';

        $largePath =
            $imagesPath . '/large';


        // Båda mapparna måste finnas
        if (
            !is_dir($thumbnailPath) ||
            !is_dir($largePath)
        ) {
            continue;
        }


        /*
        |--------------------------------------------------------------------------
        | Hämta bilder
        |--------------------------------------------------------------------------
        */

        $images = getImages(
            $thumbnailPath,
            $largePath,
            $category,
            $albumName,
            $allowedExtensions
        );


        /*
        |--------------------------------------------------------------------------
        | Hoppa över tomma album
        |--------------------------------------------------------------------------
        */

        if (count($images) === 0) {
            continue;
        }


        /*
        |--------------------------------------------------------------------------
        | Skapa covers
        |--------------------------------------------------------------------------
        */

        $covers = [];


        foreach (
            array_slice($images, 0, 4)
            as $image
        ) {

            $covers[] = [

                'name' =>
                    $image['name'],

                'thumbnail' =>
                    $image['thumbnail']
            ];
        }


        /*
        |--------------------------------------------------------------------------
        | Lägg till album
        |--------------------------------------------------------------------------
        */

        $albums[] = [
            'name' => formatName($albumName),
            'slug' => createSlug($albumName),
            'folder' => $albumName,
            'imageCount' => count($images),
            'timestamp' => getLatestImageTimestamp(
                $images,
                $thumbnailPath,
                $largePath
            ),
            'covers' => $covers
        ];
    }


    echo json_encode(
        [

            'name' =>
                formatName($category),

            'slug' =>
                $category,

            'albums' =>
                $albums
        ],
        JSON_UNESCAPED_UNICODE |
        JSON_PRETTY_PRINT
    );

    exit;
}


/*
|--------------------------------------------------------------------------
| 3. GET /gallery-api/?category=Diving&album=Diving-Dalaro
|
| Returnerar alla bilder i albumet
|--------------------------------------------------------------------------
|
| $album är nu en SLUG.
|
| Exempel:
|
| URL:
| Diving-Dalaro
|
| Faktisk mapp:
| Diving_Dalarö
|
| Vi letar därför igenom kategorins mappar
| och hittar den vars slug matchar URL:en.
|--------------------------------------------------------------------------
*/


$albumPath = null;
$albumFolder = null;


foreach (scandir($categoryPath) as $folderName) {

    if (
        $folderName === '.' ||
        $folderName === '..'
    ) {
        continue;
    }


    $folderPath =
        $categoryPath . '/' . $folderName;


    // Bara mappar räknas
    if (!is_dir($folderPath)) {
        continue;
    }


    // Kontrollera om mappens slug matchar URL-sluggen
    if (createSlug($folderName) === $album) {

        $albumPath =
            $folderPath;

        $albumFolder =
            $folderName;

        break;
    }
}


/*
|--------------------------------------------------------------------------
| Albumet hittades inte
|--------------------------------------------------------------------------
*/

if ($albumPath === null) {

    http_response_code(404);

    echo json_encode([
        'error' => 'Album not found'
    ]);

    exit;
}


/*
|--------------------------------------------------------------------------
| Bildmappar
|--------------------------------------------------------------------------
*/

$imagesPath =
    $albumPath . '/images';

$thumbnailPath =
    $imagesPath . '/thumbnails';

$largePath =
    $imagesPath . '/large';


if (
    !is_dir($thumbnailPath) ||
    !is_dir($largePath)
) {

    http_response_code(404);

    echo json_encode([
        'error' => 'Image folders not found'
    ]);

    exit;
}


/*
|--------------------------------------------------------------------------
| Hämta bilder
|--------------------------------------------------------------------------
*/

$images = getImages(
    $thumbnailPath,
    $largePath,
    $category,
    $albumFolder,
    $allowedExtensions
);


/*
|--------------------------------------------------------------------------
| Returnera albumet
|--------------------------------------------------------------------------
*/

echo json_encode(
    [

        // Det användaren ser
        'name' =>
            formatName($albumFolder),

        // URL-slug
        'slug' =>
            createSlug($albumFolder),

        // Faktiska mappen
        'folder' =>
            $albumFolder,

        // Kategori
        'category' =>
            $category,

        // Bilder
        'images' =>
            $images
    ],
    JSON_UNESCAPED_UNICODE |
    JSON_PRETTY_PRINT
);