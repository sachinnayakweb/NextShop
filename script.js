// Scroll functionality to hide/show Layer 2
document.addEventListener("DOMContentLoaded", () => {
    const layer2 = document.getElementById("layer2");
    
    if (layer2) {
        let lastScrollTop = 0;
        
        window.addEventListener("scroll", () => {
            let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // If scrolled down more than 50px, hide Layer 2
            if (scrollTop > 50) {
                layer2.classList.add("hidden");
            } else {
                layer2.classList.remove("hidden");
            }
            
            lastScrollTop = scrollTop;
        });
    }

    // Location Dropdown Toggle
    const locationBtn = document.getElementById("locationBtn");
    const locationMenu = document.getElementById("locationMenu");
    
    if (locationBtn && locationMenu) {
        locationBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            locationMenu.classList.toggle("active");
        });
        
        // Close menu when clicking outside
        document.addEventListener("click", (e) => {
            if (!locationMenu.contains(e.target) && !locationBtn.contains(e.target)) {
                locationMenu.classList.remove("active");
            }
        });
        
        // Prevent click inside menu from closing it
        locationMenu.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    }
});

// Location Menu Actions
function updateLocationText(text) {
    const locationText = document.getElementById("locationText");
    if (locationText) {
        locationText.innerText = text;
    }
    const locationMenu = document.getElementById("locationMenu");
    if (locationMenu) {
        locationMenu.classList.remove("active");
    }
}

function detectLocation() {
    updateLocationText("Detecting...");
    
    // Simulate detecting location with sensor/API
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Success: Mock transforming lat/long to a nice city name
                setTimeout(() => {
                    updateLocationText("New York, NY (Auto)");
                }, 800);
            },
            (error) => {
                // Error fallback
                setTimeout(() => {
                    updateLocationText("San Francisco, CA");
                    alert("Location access denied. Using fallback location.");
                }, 500);
            }
        );
    } else {
        updateLocationText("Location not supported");
    }
}

function setPinCode() {
    const pin = document.getElementById("pinCode").value;
    if (pin && pin.length >= 4) {
        updateLocationText("PIN: " + pin);
        document.getElementById("pinCode").value = "";
    } else {
        alert("Please enter a valid PIN code.");
    }
}

function setManualAddress() {
    const address = document.getElementById("manualAddress").value;
    if (address && address.trim().length > 0) {
        // Truncate if too long
        let displayText = address.length > 15 ? address.substring(0, 15) + "..." : address;
        updateLocationText(displayText);
        document.getElementById("manualAddress").value = "";
    } else {
        alert("Please enter an address.");
    }
}
