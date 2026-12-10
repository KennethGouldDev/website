const text = document.getElementById("now_listening_text")
const image = document.getElementById("now_listening_image")
const header = document.getElementById("now_listening_header")
async function updateNowListening(){
    try {
        const response = await fetch("https://kennethgould-counter.kennethgould.workers.dev/api/now-playing")
        const song = await response.json();

        if (!response.ok || !song.title) throw new Error("No song data man")

        header.hidden = false
        image.hidden = false
        
        if (song.playing){
            // listening
            header.innerHTML = "im bumpin' this<br><u>right now</u>"
        } else if (!song.played_at){
            // paused
            header.innerHTML = "currently paused"
        } else {
            // not listening to anything, show last thing i listened to
            header.innerHTML = `last song I<br>jammed out to:<br>
                <span class="listening_ago">${howLongAgo(new Date(song.played_at))}</span>`
        }
         
        text.style.transform = ""
        text.textContent = `${song.title} - ${song.artist}`
        text.href = song.url

        // we need to do some funky stuff because security reasons..
        image.crossOrigin = "anonymous"
        image.src = song.image

        await image.decode()

        let color = getDominantColor(image)

        // // dilute color, make it a minimum brightness
        // let color_rgb = color.split(",").map(Number)
        // const dilute = 50
        // color_rgb[0] = Math.max(dilute, color_rgb[0])
        // color_rgb[1] = Math.max(dilute, color_rgb[1])
        // color_rgb[2] = Math.max(dilute, color_rgb[2])
        // color = `${color_rgb[0]}, ${color_rgb[1]}, ${color_rgb[2]}`;

        image.style.setProperty("--album-color", color)
        header.style.setProperty("--album-color", color)
        text.style.setProperty("--album-color", color)
    }
    catch {
        // failed :(
        text.textContent = "Getting spotify info failed.. :("
        text.style.color = "rgb(255,255,255)"
        text.style.transform = "translateY(-10px)"
        image.hidden = true
        header.hidden = true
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

    // now we sort them by the most dominant color
    // we are gonna do some special stuff here though, because we dont necessarily
    // want to use the most frequent color, we also want to use a more saturated color.
    // Otherwise, most albums would return a boring black or white background color, which is boring.
    const saturation_weight = 1.5
    const brightness_weight = 3

    const color_entries = Object.entries(colors)
    color_entries.sort(function(a, b) {
        // get the frequency of each color
        const colorA_count = a[1];
        const colorB_count = b[1];

        // get the rgb values ( and also convert them into number arrays )
        const colorA_rgb = a[0].split(",").map(Number)
        const colorB_rgb = b[0].split(",").map(Number)

        // now we calculate the saturation of both colors
        // a simple formula to calculate saturation:
        // (biggest rgb - smallest rgb) / biggest rgb
        // gives a number from 0 to 1 of how grayscale it is

        // calculate saturation for color a
        const colorA_max = Math.max(...colorA_rgb)
        const colorA_min = Math.min(...colorA_rgb)
        let colorA_saturation
        if (colorA_max == 0) { colorA_saturation = 0}
        else {colorA_saturation = (colorA_max - colorA_min)/colorA_max}

        // calculate saturation for color b
        const colorB_max = Math.max(...colorB_rgb)
        const colorB_min = Math.min(...colorB_rgb)
        let colorB_saturation
        if (colorB_max == 0) { colorB_saturation = 0}
        else {colorB_saturation = (colorB_max - colorB_min)/colorB_max}

        // also favor brighter colors
        const colorA_brightness = Math.max(...colorA_rgb)/255
        const colorB_brightness = Math.max(...colorB_rgb)/255

        // calculate final scores
        const colorA_score = colorA_count * Math.pow(colorA_saturation, saturation_weight) * Math.pow(colorA_brightness, brightness_weight);
        const colorB_score = colorB_count * Math.pow(colorB_saturation, saturation_weight) * Math.pow(colorB_brightness, brightness_weight);

        return colorB_score - colorA_score
    })

    return color_entries[0][0]
}


// cool album cover follow mouse thing
image.addEventListener("mousemove", function(event) {
    // get the position and dimensions of the image
    const rect = image.getBoundingClientRect();

    // get mouse pos relative to center
    const x = event.clientX - rect.left - (rect.width / 2)
    const y = event.clientY - rect.top - (rect.height / 2)

    // convert the positions into a rotation
    const strength = 35
    const rotateX = -(y / rect.height) * strength;
    const rotateY = (x / rect.width) * strength;

    // apply
    image.style.transform = `
        perspective(500px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(1.05)
    `
})
image.addEventListener("mouseleave", function(event) {
    image.style.transform = `
        perspective(500px)
        rotateX(0deg)
        rotateY(0deg)
        scale(1)
    `
})

// for calculating how long ago we listened to a song
// isoString is a datatype that you can convert Date objects into
function howLongAgo(currentDate){
    const seconds = Math.floor((Date.now() - currentDate.getTime()) / 1000)
    console.log(seconds)
    if (seconds < 60) return "I just now stopped jamming"
    const minutes = Math.floor(seconds/60)
    if (minutes < 60) return `${minutes} minute${minutes == 1 ? "" : "s"} ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hour${hours == 1 ? "" : "s"} ago`
    const days = Math.floor(hours / 24)
    return `${days} day${days == 1 ? "" : "s"} ago`
}