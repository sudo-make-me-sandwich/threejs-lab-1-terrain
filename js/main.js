// ссылка на блок веб-страницы, в котором будет отображаться графика
var container;

// переменные: камера, сцена и отрисовщик
var camera, scene, renderer;
const N = 255;
var imagedata;

// функция инициализации камеры, отрисовщика, объектов сцены и т.д.
init();

// обновление данных по таймеру браузера
animate();

// в этой функции можно добавлять объекты и выполнять их первичную настройку
function init() {
    // получение ссылки на блок html-страницы
    container = document.getElementById('container');
    // создание сцены
    scene = new THREE.Scene();

    // установка параметров камеры
    // 45 - угол обзора
    // window.innerWidth / window.innerHeight - соотношение сторон
    // 1 и 4000 - ближняя и дальняя плоскости отсечения
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 4000);

    // установка позиции камеры
    camera.position.set(N / 2, N / 2, N * 1.6);

    // установка точки, на которую камера будет смотреть
    camera.lookAt(new THREE.Vector3(N / 2, 0, N / 2));

    // создание отрисовщика
    renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    // закрашивание экрана синим цветом, заданным в шестнадцатеричной системе
    renderer.setClearColor(0x000000ff, 1);

    container.appendChild(renderer.domElement);

    // добавление обработчика события изменения размеров окна
    window.addEventListener('resize', onWindowResize, false);

    var spotlight = new THREE.PointLight(0xffffff);
    spotlight.position.set(N, N, N / 2);
    scene.add(spotlight);

    var canvas = document.createElement('canvas');
    var context = canvas.getContext('2d');
    var img = new Image();

    img.onload = function () {
        canvas.width = img.width;
        canvas.height = img.height;
        context.drawImage(img, 0, 0);
        imagedata = context.getImageData(0, 0, img.width, img.height);
        addGrid();
    };
    img.src = 'pics/plateau.jpg';
}

function onWindowResize() {
    // изменение соотношения сторон для виртуальной камеры
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    // изменение соотношения сторон рендера
    renderer.setSize(window.innerWidth, window.innerHeight);
}
// в этой функции можно изменять параметры объектов и обрабатывать действия пользователя
function animate() {
    // добавление функции на вызов при перерисовке браузером страницы 
    requestAnimationFrame(animate);

    render();
}

function render() {
    // рисование кадра
    renderer.render(scene, camera);
}


function getPixel(imagedata, x, y) {
    var position = (x + imagedata.width * y) * 4;
    return imagedata.data[position];
}

function addGrid() {
    var geometry = new THREE.Geometry();

    for (var z = 0; z < N; z++) {
        for (var x = 0; x < N; x++) {
            var y = getPixel(imagedata, x, z) / 10;
            geometry.vertices.push(new THREE.Vector3(x, y, z));
        }
    }

    for (var z = 0; z < N - 1; z++) {
        for (var x = 0; x < N - 1; x++) {
            var a = x + z * N;
            geometry.faces.push(new THREE.Face3(a, a + N + 1, a + 1));
            geometry.faces.push(new THREE.Face3(a, a + N, a + N + 1));
        }
    }

    // Текстурные координаты задаются в порядке вершин каждой грани.
    geometry.faces.forEach(function (face) {
        var uv = [face.a, face.b, face.c].map(function (index) {
            var vertex = geometry.vertices[index];
            return new THREE.Vector2(vertex.x / (N - 1), vertex.z / (N - 1));
        });
        geometry.faceVertexUvs[0].push(uv);
    });

    var loader = new THREE.TextureLoader();
    var tex = loader.load('pics/grasstile.jpg');
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);

    geometry.computeFaceNormals();
    geometry.computeVertexNormals();

    var material = new THREE.MeshLambertMaterial({
        map: tex,
        wireframe: false,
        side: THREE.DoubleSide
    });
    scene.add(new THREE.Mesh(geometry, material));
}
