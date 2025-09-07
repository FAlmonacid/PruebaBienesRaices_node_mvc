// Esto deshabilité
//import { Dropzone } from 'dropzone'

const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content'); 

Dropzone.options.imagen = {
    acceptedFiles: ".jpg,.png,.gif",
    dictDefaultMessage: "Arrastra una imagen o haz click para seleccionar una" ,
    maxFilesize: 5,
    maxFiles: 1,
    paralelsUploads: 1,
    autoProcessQueue: false,
    addRemoveLinks: true,
    uploadMultiple: false,
    dictRemoveFile: "Eliminar imagen",
    dictCancelUpload: "Cancelar carga",
    dictUploadCanceled: "Carga cancelada",
    dictCancelUploadConfirmation: "¿Seguro que quieres cancelar esta carga?",
    dictMaxFilesExceeded: "Solo puedes subir una imagen",
    headers : {'CSRF-Token': token},
    paramName : 'imagen',
    init: function() {
        const dropzone = this;
        const btnPublicar = document.querySelector('#publicar');

        btnPublicar.addEventListener('click', function() {
            dropzone.processQueue();
        })

        dropzone.on('queuecomplete', function() {
            if ( dropzone.getActiveFiles().length == 0 ) {
                window.location.href = '/mis-propiedades'
            }
        })

    }


}