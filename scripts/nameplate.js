
const nameplate_text = document.getElementById("nameplate-text")
const clicks_display = document.getElementById("nameplate-clicks-display")


let can_click = true
nameplate_text.addEventListener("click", async function(){
    // click delay
    if (can_click == false) { return} 
    can_click = false
    try {
        // increment by POSTING to the counter link
        const response = await fetch(
            "https://kennethgould-counter.kennethgould.workers.dev/api/counter",
            {
                method: "POST"
            }
        )
        // Incrementing also conveniently returns how many clicks!
        const data = await response.json()
        update_clicks_display(data.count)
    } finally {
        // lil click delay
        setTimeout(() => can_click = true, 50)
    }
})

// set opacity based on last time clicked

let prev_clicks = null
function update_clicks_display(num){
    if (prev_clicks == num) { return; }
    prev_clicks = num
    clicks_display.innerHTML = 
        "Live Total Click Count:<span id='clicks_display_clicks'>" + num + "</span>"

    // change size animation if number changed
    const clicks_text = document.getElementById("clicks_display_clicks")

    // start and end size
    // change this based on how many trailing zeros
    const trailing = countTrailingZeros(num)
    clicks_text.style.setProperty("--clickPopStartSize", 2.5 + trailing/3 + "rem")
    clicks_text.style.setProperty("--clickPopEndSize", 2 + trailing/3 + "rem")

    clicks_text.classList.remove("pop")
    // frontend trick to "refresh the page" before we add the same class again
    void clicks_text.offsetWidth
    clicks_text.classList.add("pop")
}

function countTrailingZeros(num){
    if (num == 0) return 1; // 0 is a special case
    const match = num.toString().match(/0+$/) // this silly regex gets how many 0s are at the end!
    return match ? match[0].length : 0;
}

async function get_database_clicks(){
    // here we are accessing the cloudfare and d1 backend to get how many times the nameplate has been clicked :)
    const response = await fetch(
        "https://kennethgould-counter.kennethgould.workers.dev/api/counter"
    )
    const data = await response.json()
    return data.count
}


// every second get how many clicks have happened
const interval = setInterval(continuously_update_click_display, 1000)
async function continuously_update_click_display(){
    update_clicks_display(await get_database_clicks())
}
update_clicks_display


// show click count on hover
nameplate_text.addEventListener("mouseenter", () => {
    clicks_display.style.height = "40px"
})
nameplate_text.addEventListener("mouseleave", () => {
    clicks_display.style.height = "0px"
})