import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动剥离未在 DTO 中定义的属性
      transform: true, // 自动转换类型
      forbidNonWhitelisted: true, // 如果有未定义的属性则抛出错误
      transformOptions: {
        enableImplicitConversion: true, // 启用隐式类型转换
      },
    }),
  );

  // 启用 CORS
  app.enableCors();

  // Swagger 配置
  const config = new DocumentBuilder()
    .setTitle('Bitable 重构版 API 文档')
    .setDescription('元数据驱动的多维表格系统 API 文档')
    .setVersion('1.0')
    .addTag('tables', '表格管理')
    .addTag('fields', '字段管理')
    .addTag('records', '记录管理')
    .addTag('views', '视图管理')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: '请输入 JWT token',
        in: 'header',
      },
      'JWT-auth', // 这个名字要和控制器中的 @ApiBearerAuth() 保持一致
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // 自定义 Swagger 配置
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'Bitable API Docs',
    customCss: `
      .topbar-wrapper img { content: url('https://nestjs.com/logo-small.jpeg'); }
      .swagger-ui .topbar { background-color: #1a1a1a; }
      .swagger-ui .info { margin: 20px 0; }
    `,
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.0/swagger-ui-bundle.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.0/swagger-ui-standalone-preset.js',
    ],
    swaggerOptions: {
      persistAuthorization: true, // 持久化授权信息
      docExpansion: 'none', // 默认折叠所有接口
      filter: true, // 启用搜索过滤
      showRequestDuration: true, // 显示请求耗时
      syntaxHighlight: {
        activate: true,
        theme: 'monokai',
      },
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
}

bootstrap();
