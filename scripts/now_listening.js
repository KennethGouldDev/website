const text = document.getElementById("now_listening_text")
const image = document.getElementById("now_listening_image")
const header = document.getElementById("now_listening_header")
async function updateNowListening(){
    try {
        const response = await fetch("https://kennethgould-counter.kennethgould.workers.dev/api/now-playing")
        const song = await response.json();

        header.innerHTML = song.playing ? "Im bumpin' this<br><u>right now:</u>" : "Last song I<br>jammed out to:"
        text.textContent = `${song.title} - ${song.artist}`
        text.href = song.url

        // we need to do some funky stuff because security reasons..
        image.crossOrigin = "anonymous"
        image.src = song.image

        await image.decode()

        let color = getDominantColor(image)
        image.style.setProperty("--album-color", color)
        header.style.setProperty("--album-color", color)
    }
    catch {
        text.textContent = "Aww man, spotify is unavailable..."
        text.removeAttribute("href") // stop it from being a link
    }
}

updateNowListening()
setInterval(updateNowListening, 10000) // check again every 10 seconds


// we want to get the most dominant color in the image and use that as the border and glow
function getDominantColor(img){
    // draw it on a canvas
    // this is so that we can just quickly draw the image on it
    // and then from there get pixel color data
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // shrink the image to make the processing faster
    canvas.width = 32;
    canvas.height = 32;

    ctx.drawImage(img, 0, 0, 32, 32)

    const imageData = ctx.getImageData(0,0,32,32)
    const pixels = imageData.data

    const colors = {};
    // go through every pixel
    for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i]
        const g = pixels[i + 1]
        const b = pixels[i + 2]
        const a = pixels[i + 3]

        // group similar colors together
        const quantize = 32
        const qr = Math.round(r / quantize) * quantize
        const qg = Math.round(g / quantize) * quantize
        const qb = Math.round(b / quantize) * quantize
        const color = `${qr}, ${qg}, ${qb}`;

        colors[color] = (colors[color] || 0) + 1
    }

    // get the most common color
    // Object.entries() turns it from a dictionary into an array of key-value pairs
    // this sort thing is a little complex for my weeny brain so let me explain it
    // a and b are the first and second elements being compared
    // sort wants a function that returns something true or false
    // (or in this case above or below zero, which gets turned into a boolean)
    // finding the different between b and a sorts it so that the bigger number gets moved to be first
    // and then, one [0] gets the first element of the big array, and finally another [0] gets the color

    const dominant = Object.entries(colors)
        .sort((a, b) => b[1] - a[1])[0][0]
    return `rgb(${dominant})`
}
