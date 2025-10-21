import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import * as dat from 'lil-gui'

/**
 * Debug
 */
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87CEEB)

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const bakedShadow = textureLoader.load('/textures/bakedShadow.jpg')

/**
 * Lights
 */

// Spot light
const spotLight = new THREE.SpotLight(0xffffff, 0.8, 10, Math.PI * 0.3)
spotLight.castShadow = true
spotLight.position.set(0, 5, 0)
spotLight.target.position.set(0, 0, 0)
spotLight.shadow.mapSize.set(2048, 2048)
spotLight.shadow.camera.fov = 30
spotLight.shadow.camera.near = 0.1
spotLight.shadow.camera.far = 20
scene.add(spotLight)
scene.add(spotLight.target)

const spotLightCameraHelper = new THREE.CameraHelper(spotLight.shadow.camera)
spotLightCameraHelper.visible = false
scene.add(spotLightCameraHelper)

// Ambient light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.3)
gui.add(ambientLight, 'intensity').min(0).max(1).step(0.001)
scene.add(ambientLight)

// Directional light
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5)
directionalLight.position.set(2, 4, -1)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(2048, 2048)
directionalLight.shadow.camera.near = 0.1
directionalLight.shadow.camera.far = 10
directionalLight.shadow.camera.left = -5
directionalLight.shadow.camera.right = 5
directionalLight.shadow.camera.top = 5
directionalLight.shadow.camera.bottom = -5
directionalLight.shadow.radius = 3
scene.add(directionalLight)

// Update camera projection and helper
directionalLight.shadow.camera.updateProjectionMatrix()
const directionalLightCameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera)
directionalLightCameraHelper.visible = false
scene.add(directionalLightCameraHelper)

// GUI controls for shadow camera (optional)
const shadowFolder = gui.addFolder('Directional Light Shadow Camera')
shadowFolder.add(directionalLight.shadow.camera, 'near', 0.1, 10, 0.1).onChange(() => {
  directionalLight.shadow.camera.updateProjectionMatrix()
  directionalLightCameraHelper.update()
})
shadowFolder.add(directionalLight.shadow.camera, 'far', 1, 20, 0.1).onChange(() => {
  directionalLight.shadow.camera.updateProjectionMatrix()
  directionalLightCameraHelper.update()
})

// Point light
const pointLight = new THREE.PointLight(0xffffff, 0.3)
pointLight.castShadow = false
pointLight.position.set(-1, 1, 0)
pointLight.shadow.mapSize.set(1024, 1024)
pointLight.shadow.camera.near = 0.1
pointLight.shadow.camera.far = 5
scene.add(pointLight)

const pointLightCameraHelper = new THREE.CameraHelper(pointLight.shadow.camera)
pointLightCameraHelper.visible = false
scene.add(pointLightCameraHelper)

/**
 * Materials
 */
const material = new THREE.MeshStandardMaterial()
material.roughness = 0.7
gui.add(material, 'metalness').min(0).max(1).step(0.001)
gui.add(material, 'roughness').min(0).max(1).step(0.001)

const simpleShadow = textureLoader.load('/textures/simpleShadow.jpg')

/**
 * Objects
 */
// Text object
let textMesh = null

// Load font and create text
const fontLoader = new FontLoader()
fontLoader.load(
    'https://threejs.org/examples/fonts/helvetiker_regular.typeface.json',
    (font) => {
        const textGeometry = new TextGeometry('Gooning', {
            font: font,
            size: .40,
            height: 0.1,
            curveSegments: 12,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.01,
            bevelOffset: 0,
            bevelSegments: 5
        })
        
        textGeometry.center()
        
        const textMaterial = new THREE.MeshStandardMaterial()
        textMaterial.color = new THREE.Color(0x000000)
        textMaterial.roughness = 0.7
        textMesh = new THREE.Mesh(textGeometry, textMaterial)
        textMesh.position.y = 1
        textMesh.rotation.x = -Math.PI * 0.5
        textMesh.castShadow = true
        scene.add(textMesh)
    }
)

const plane = new THREE.Mesh(
  new THREE.PlaneGeometry(5, 5),
  material
)

plane.rotation.x = -Math.PI * 0.5
plane.position.y = -0.5
plane.receiveShadow = true

scene.add(plane)

const textShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 0.5),
  new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    alphaMap: simpleShadow
  })
)
textShadow.rotation.x = -Math.PI * 0.5
textShadow.position.y = plane.position.y + 0.01
scene.add(textShadow)

/**
 * Sizes
 */
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
}

window.addEventListener('resize', () => {
  sizes.width = window.innerWidth
  sizes.height = window.innerHeight

  camera.aspect = sizes.width / sizes.height
  camera.updateProjectionMatrix()

  renderer.setSize(sizes.width, sizes.height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(1, 1, 2)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
  canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () => {
  const elapsedTime = clock.getElapsedTime()

  // Update the text
  if (textMesh) {
    textMesh.position.x = Math.cos(elapsedTime) * 1.5
    textMesh.position.z = Math.sin(elapsedTime) * 1.5

  }

  // Update the shadow
  if (textMesh) {
    textShadow.position.x = textMesh.position.x
    textShadow.position.z = textMesh.position.z
    textShadow.material.opacity = (1 - (textMesh.position.y - 0.5)) * 0.3
  }

  // Update controls
  controls.update()

  // Render
  renderer.render(scene, camera)

  // Call tick again on the next frame
  window.requestAnimationFrame(tick)
}

tick()
