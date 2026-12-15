export function getDoctorImage(image) {

    if (!image || image.trim() === "") {
        return "images/avatar.png";
    }

    return `images/doctors/${image}`;
}