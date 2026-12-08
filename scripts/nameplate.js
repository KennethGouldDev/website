
const nameplate_text = document.getElementById("nameplate-text")
const clicks_display = document.getElementById("nameplate-clicks-display")

// here we are accessing the cloudfare and d1 backend to get how many times the nameplate has been clicked :)

let clicks = 0

clicks_display.textContent = ""
nameplate_text.addEventListener("click", function(){
    clicks++
})

// set opacity based on last time clicked


async function update_clicks_display(){
    // get the count value from the d1 worker
    const response = await fetch(
        "https://kennethgould-counter.kennethgould.workers.dev/api/counter"
    )

    const data = await response.json()

    clicks_display.textContent = "clicks: " + data.count
}

update_clicks_display()