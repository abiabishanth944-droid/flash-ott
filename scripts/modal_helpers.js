
// Modal Helper Functions
window.closePremiumModal = function () {
    const modal = document.getElementById('premium-modal');
    if (modal) {
        modal.classList.remove('show');
    }
};

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const premiumModal = document.getElementById('premium-modal');
    if (e.target === premiumModal) {
        closePremiumModal();
    }

    const infoModal = document.getElementById('more-info-modal');
    if (e.target === infoModal) {
        closeInfoModal();
    }
});

window.closeInfoModal = function () {
    const modal = document.getElementById('more-info-modal');
    if (modal) {
        modal.classList.remove('show');
    }
};
