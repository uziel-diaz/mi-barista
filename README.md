# Mi Barista ☕

Guía interactiva de 44 cápsulas Vertuo del catálogo mexicano de diciembre de 2026 y skill de Alexa en español de México. Elige un café por aroma, intensidad o tamaño y consulta cuánta leche agregar, en mililitros y onzas líquidas.

## Guía web

Abre [index.html](index.html) en un navegador. Puedes buscar «cacao», filtrar por «Leche fría» e imprimir las recetas seleccionadas. Las fotos se cargan desde Nespresso y requieren internet. Para alojar la guía, publica el archivo en un servidor estático o activa GitHub Pages desde la raíz de la rama main.

## Alexa y Echo Show

La skill funciona de forma independiente de la web. Usa AWS Lambda y muestra controles táctiles en equipos compatibles con APL. Para probar la lógica y preparar el archivo de despliegue, ejecuta desde la raíz con Node.js y zip instalados:

```sh
cd alexa
node test.js
zip -j lambda.zip lambda/index.js lambda/cafes.json
```

Sigue las [instrucciones de configuración](alexa/LEEME.txt). Prueba «Alexa, abre mi barista» y luego «Cómo preparo Bianco Doppio» o «Recomiéndame un café frío». Las pruebas locales cubren las recetas y filtros. Falta validar la voz y pantalla en el dispositivo.

## Colaborar

Para corregir un dato, enlaza la ficha del café y actualiza tanto la guía como el [catálogo de Alexa](alexa/lambda/cafes.json). Ejecuta las pruebas antes de proponer cambios. Consulta el [código de conducta](CODE_OF_CONDUCT.md).

## Créditos

Proyecto independiente sin afiliación con Nespresso, Starbucks ni Amazon. Las recetas son sugerencias del proyecto. Los datos proceden del [catálogo de Nespresso México](https://www.nespresso.com/mx/es/order/capsules/vertuo). La [licencia MIT](LICENSE) cubre el código original. Las marcas y fotografías pertenecen a sus respectivos titulares. El código de conducta adapta Contributor Covenant 2.1.
