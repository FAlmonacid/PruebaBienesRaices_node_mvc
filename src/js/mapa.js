//import { document } from "postcss";


(function() {


    const lat = document.querySelector('#lat').value || -33.4524482;
    const lng = document.querySelector('#lng').value || -70.6277376;
//    const lat = -33.4524482;
//    const lng = -70.6277376;
    const mapa = L.map('mapa').setView([lat, lng ], 16);

    let marker;

    //Utilizar Provider y GeoCoder 
    const geocodeService= L.esri.Geocoding.geocodeService();


    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);

    marker = new L.marker([lat, lng], {
        draggable: true,
        autoPan: true
    }).addTo(mapa);




    marker.on('moveend', function (e) {
        const marker = e.target;
        const position = marker.getLatLng();

        //mapa.panTo( position);
        mapa.panTo(position, { animate: true, duration: 1 });

        //Obtener la direccion al soltar el pin
        geocodeService.reverse().latlng(position, 16).run(function(error, result) {
            marker.bindPopup(result.address.LongLabel).openPopup();

            console.log(result); 
            document.querySelector('.calle').textContent = result?.address?.Address ?? '';
            document.querySelector('#calle').value = result?.address?.Address ?? '';
            document.querySelector('#lat').value = result?.latlng?.lat ?? '';
            document.querySelector('#lng').value = result?.latlng?.lng ?? '';


        })


    })


})()
