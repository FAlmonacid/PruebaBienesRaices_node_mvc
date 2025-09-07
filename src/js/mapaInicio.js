(function()  {

    const lat = -33.4524482;
    const lng = -70.6277376;
    const mapa = L.map('mapa-inicio').setView([lat, lng ], 16);

    let markers = new L.FeatureGroup().addTo(mapa);

    console.log(markers);


    const categoriasSelect = document.querySelector('#categorias');
    const preciosSelect = document.querySelector('#precios'); 

    let propiedades= [];

    const filtros = {
        categoria: '' ,
        precio: ''
}




    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);

    categoriasSelect.addEventListener('change', e => {
        filtros.categoria = e.target.value;
        filtrarPropiedades()
    });

    preciosSelect.addEventListener('change', e => {
        filtros.precio = e.target.value;
        filtrarPropiedades()    
    });


    const obtenerPropiedades = async () => {
        try {

            const url = '/api/propiedades';
            const respuesta = await fetch(url);
            propiedades = await respuesta.json();

            mostrarPropiedades(propiedades);
        } catch (error) {
            console.log(error);
        }
    };

    const mostrarPropiedades = (propiedades) => {
        
        //Limpiar en el mapa los markers previos.. 
        markers.clearLayers();
        
        propiedades.forEach(propiedad => {
            const marker = new  L.marker([propiedad?.lat, propiedad?.lng],{
                autoPan: true
            })
            .addTo(mapa)
            .bindPopup(`
                <p class="text-indigo-600 font-bold">${propiedad?.categoria.nombre}</p>
                <h1 class="text-xl font-bold uppercase my-2">${propiedad?.titulo}</h1> 
                <img src="/uploads/${propiedad?.imagen}" alt="imagen propiedad ${propiedad?.titulo}" class="h-40 w-full object-cover">  
                <p class="text-gray-500 font-bold">Precio $: ${propiedad?.precio.nombre}</p>
                <a href="/propiedad/${propiedad?.id}" class="bg-indigo-700 block p-2 font-bold text-red-800 text-center">Ver Propiedad</a>
            `)
            markers.addLayer(marker);
        });
    };


    const filtrarPropiedades = () => {

        const resultado = propiedades
        .filter(filtrarCategoria)
        .filter(filtrarPrecio)

        mostrarPropiedades(resultado);
        console.log(resultado);

    }

    const filtrarCategoria = (propiedades) => {
        return filtros.categoria ? propiedades.categoriaId == filtros.categoria : propiedades;
    }

    const filtrarPrecio = (propiedades) => {
        return filtros.precio ? propiedades.precioId == filtros.precio : precios;
    }


    obtenerPropiedades();
})();
