import { GLView } from 'expo-gl';

/**
 * 使用 GLView 读取图片像素数据并转换为模型输入格式
 * 直接读取 640x640 尺寸的像素数据
 * 
 * @param imageUri 图片 URI
 * @param width 原始图片宽度
 * @param height 原始图片高度
 * @returns 归一化后的 RGB 像素数据 (Float32Array, 形状: [640*640*3])
 */
export async function readImagePixels(
  imageUri: string,
  width: number,
  height: number
): Promise<Float32Array> {
  return new Promise((resolve, reject) => {
    console.log('[readImagePixels] 开始读取像素数据');
    console.log('[readImagePixels] 图片 URI:', imageUri);
    console.log('[readImagePixels] 原始图片尺寸:', width, 'x', height);

    const targetWidth = 640;
    const targetHeight = 640;

    GLView.createContextAsync()
      .then((gl) => {
        console.log('[readImagePixels] GL 上下文创建成功');
        try {
          // 创建源纹理（加载原始图片）
          const sourceTexture = gl.createTexture();
          if (!sourceTexture) {
            throw new Error('无法创建源纹理');
          }
          gl.bindTexture(gl.TEXTURE_2D, sourceTexture);

          // 处理 URI 格式
          let localUri = imageUri;
          if (!imageUri.startsWith('file://')) {
            localUri = imageUri.startsWith('/')
              ? `file://${imageUri}`
              : `file:///${imageUri}`;
          }

          // 加载图片到源纹理
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            { localUri } as any
          );

          // 设置源纹理参数
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          // 创建目标纹理（640x640）
          const targetTexture = gl.createTexture();
          if (!targetTexture) {
            throw new Error('无法创建目标纹理');
          }
          gl.bindTexture(gl.TEXTURE_2D, targetTexture);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            targetWidth,
            targetHeight,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            null
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

          // 创建帧缓冲并绑定目标纹理
          const framebuffer = gl.createFramebuffer();
          if (!framebuffer) {
            throw new Error('无法创建帧缓冲');
          }
          gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER,
            gl.COLOR_ATTACHMENT0,
            gl.TEXTURE_2D,
            targetTexture,
            0
          );

          // 检查帧缓冲状态
          const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
          if (status !== gl.FRAMEBUFFER_COMPLETE) {
            throw new Error(`帧缓冲不完整: ${status}`);
          }

          // 设置视口为 640x640
          gl.viewport(0, 0, targetWidth, targetHeight);

          // 创建简单的着色器程序来渲染纹理
          const vertexShaderSource = `
            attribute vec2 a_position;
            attribute vec2 a_texCoord;
            varying vec2 v_texCoord;
            void main() {
              gl_Position = vec4(a_position, 0.0, 1.0);
              v_texCoord = a_texCoord;
            }
          `;

          const fragmentShaderSource = `
            precision mediump float;
            uniform sampler2D u_texture;
            varying vec2 v_texCoord;
            void main() {
              gl_FragColor = texture2D(u_texture, v_texCoord);
            }
          `;

          function createShader(gl: WebGLRenderingContext, type: number, source: string) {
            const shader = gl.createShader(type);
            if (!shader) throw new Error('无法创建着色器');
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
              const info = gl.getShaderInfoLog(shader);
              gl.deleteShader(shader);
              throw new Error(`着色器编译失败: ${info}`);
            }
            return shader;
          }

          function createProgram(gl: WebGLRenderingContext, vertexShader: WebGLShader, fragmentShader: WebGLShader) {
            const program = gl.createProgram();
            if (!program) throw new Error('无法创建程序');
            gl.attachShader(program, vertexShader);
            gl.attachShader(program, fragmentShader);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
              const info = gl.getProgramInfoLog(program);
              gl.deleteProgram(program);
              throw new Error(`程序链接失败: ${info}`);
            }
            return program;
          }

          const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
          const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
          const program = createProgram(gl, vertexShader, fragmentShader);

          // 设置顶点数据（全屏四边形）
          const positionBuffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([
              -1, -1, 1, -1, -1, 1,
              -1, 1, 1, -1, 1, 1,
            ]),
            gl.STATIC_DRAW
          );

          const texCoordBuffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([
              0, 1, 1, 1, 0, 0,
              0, 0, 1, 1, 1, 0,
            ]),
            gl.STATIC_DRAW
          );

          // 使用程序并设置属性
          gl.useProgram(program);

          const positionLocation = gl.getAttribLocation(program, 'a_position');
          gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
          gl.enableVertexAttribArray(positionLocation);
          gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

          const texCoordLocation = gl.getAttribLocation(program, 'a_texCoord');
          gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
          gl.enableVertexAttribArray(texCoordLocation);
          gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);

          // 绑定源纹理
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
          const textureLocation = gl.getUniformLocation(program, 'u_texture');
          gl.uniform1i(textureLocation, 0);

          // 清除并绘制
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          // 读取 640x640 的像素数据 (RGBA)
          // 注意：gl.readPixels 从底部开始读取，第一行对应图片的最后一行
          // 需要翻转 Y 轴以匹配 OpenCV 的坐标系统（第一行对应第一行）
          const pixels = new Uint8Array(targetWidth * targetHeight * 4);
          gl.readPixels(0, 0, targetWidth, targetHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

          // 翻转 Y 轴：gl.readPixels 从底部读取，需要翻转以匹配 OpenCV（从顶部读取）
          const pixelsFlipped = new Uint8Array(targetWidth * targetHeight * 4);
          const bytesPerRow = targetWidth * 4;
          for (let y = 0; y < targetHeight; y++) {
            const srcRow = targetHeight - 1 - y; // 从底部到顶部
            const srcOffset = srcRow * bytesPerRow;
            const dstOffset = y * bytesPerRow;
            pixelsFlipped.set(pixels.subarray(srcOffset, srcOffset + bytesPerRow), dstOffset);
          }

          // 打印前几个像素的原始 RGBA 值用于调试（翻转后）
          console.log('[readImagePixels] 翻转后前3个像素的原始 RGBA 值:');
          for (let i = 0; i < 3; i++) {
            const idx = i * 4;
            console.log(`  像素 ${i}: R=${pixelsFlipped[idx]}, G=${pixelsFlipped[idx + 1]}, B=${pixelsFlipped[idx + 2]}, A=${pixelsFlipped[idx + 3]}`);
          }

          // RGBA 转换为 RGB (Uint8Array)
          const rgbPixels = new Uint8Array(targetWidth * targetHeight * 3);
          for (let i = 0; i < pixelsFlipped.length; i += 4) {
            const rgbIdx = (i / 4) * 3;
            rgbPixels[rgbIdx] = pixelsFlipped[i];     // R
            rgbPixels[rgbIdx + 1] = pixelsFlipped[i + 1]; // G
            rgbPixels[rgbIdx + 2] = pixelsFlipped[i + 2]; // B
          }
          
          // 打印第一行前10个像素的 RGB 值（对应 OpenCV 的 image_resized[0][i]）
          console.log('[readImagePixels] 第一行前10个像素的 RGB 值 (对应 OpenCV image_resized[0][i]):');
          for (let i = 0; i < 10; i++) {
            const idx = i * 3;
            console.log(`  [${i}]: [${rgbPixels[idx]}, ${rgbPixels[idx + 1]}, ${rgbPixels[idx + 2]}]`);
          }

          // RGB 归一化到 [0, 1] 的 Float32Array
          // 形状: [640, 640, 3] (扁平化为 [640*640*3])
          const normalized = new Float32Array(targetWidth * targetHeight * 3);
          for (let i = 0; i < rgbPixels.length; i++) {
            normalized[i] = rgbPixels[i] / 255.0;
          }
          
          // 打印归一化后的前10个像素值（对应 OpenCV 的 image_normalized[0][i]）
          console.log('[readImagePixels] 归一化后第一行前10个像素值 (对应 OpenCV image_normalized[0][i]):');
          for (let i = 0; i < 10; i++) {
            const idx = i * 3;
            console.log(`  [${i}]: [${normalized[idx].toFixed(6)}, ${normalized[idx + 1].toFixed(6)}, ${normalized[idx + 2].toFixed(6)}]`);
          }

          // 添加批次维度: [1, 640, 640, 3]
          // 对应 Python: input_data = np.expand_dims(image_normalized, axis=0)
          // 在 JavaScript 中，由于使用扁平数组，数据已经是 [1, 640, 640, 3] 的展开形式
          // 形状信息: [1, 640, 640, 3] = 1 * 640 * 640 * 3 = 1,228,800 个元素
          // 当前 normalized 数组长度: 640 * 640 * 3 = 1,228,800 (单个批次)
          console.log('[readImagePixels] 数据形状: [1, 640, 640, 3]');
          console.log('[readImagePixels] 数据长度:', normalized.length, '(对应 1 * 640 * 640 * 3)');

          // 清理资源
          gl.deleteTexture(sourceTexture);
          gl.deleteTexture(targetTexture);
          gl.deleteFramebuffer(framebuffer);
          gl.deleteBuffer(positionBuffer);
          gl.deleteBuffer(texCoordBuffer);
          gl.deleteShader(vertexShader);
          gl.deleteShader(fragmentShader);
          gl.deleteProgram(program);
          GLView.destroyContextAsync(gl);

          console.log('[readImagePixels] 像素数据读取完成，尺寸: 640x640');
          resolve(normalized);
        } catch (error) {
          console.error('[readImagePixels] 处理过程中出错:', error);
          GLView.destroyContextAsync(gl).catch(() => {});
          reject(error);
        }
      })
      .catch((error) => {
        console.error('[readImagePixels] 创建 GL 上下文失败:', error);
        reject(error);
      });
  });
}

