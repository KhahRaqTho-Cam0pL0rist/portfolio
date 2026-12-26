import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashAccessCode } from '../src/shared/utils/hash.js';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_EMAIL || 'minhkhanh.demo@example.com';
  const accessCode = process.env.OWNER_ACCESS_CODE || 'khanh-demo-2026';
  const seedDemo = process.env.SEED_DEMO_DATA === 'true';

  let owner = await prisma.user.findUnique({ where: { email } });

  if (!owner) {
    owner = await prisma.user.create({
      data: {
        email,
        accessCodeHash: hashAccessCode(accessCode),
        careerDirection: seedDemo
          ? 'Đạo diễn hình ảnh & Biên tập Video (Film Director / Video Editor) [DEMO]'
          : null,
        status: 'active',
      },
    });
    console.log(`Created Owner account: ${email}`);
  } else {
    console.log(`Owner account already exists: ${email}`);
  }

  // Ensure settings exist
  await prisma.userSetting.upsert({
    where: { userId: owner.id },
    create: {
      userId: owner.id,
      templateKey: 'editorial-mint',
      themeKey: 'editorial-mint',
      colorConfig: {},
      componentConfig: {
        hero: 'split',
        about: 'split-facts',
        skills: 'categorized',
        projects: 'featured-plus-grid',
        experience: 'timeline',
        contact: 'split',
      },
    },
    update: {},
  });

  // Ensure all 8 core sections exist in work-first order
  const defaultSections = [
    { key: 'hero', order: 1, title: null, desc: null },
    {
      key: 'projects',
      order: 2,
      title: 'Tuyển tập dự án',
      desc: 'TVC thương hiệu, phim tài liệu ngắn, đồ họa chuyển động và bộ ảnh biên tập [DEMO].',
    },
    {
      key: 'about',
      order: 3,
      title: 'Góc nhìn & Định hướng',
      desc: 'Tư duy kể chuyện bằng khung hình và định hướng phát triển trong ngành Truyền thông đa phương tiện.',
    },
    {
      key: 'workflow',
      order: 4,
      title: 'Quy trình sản xuất',
      desc: 'Bốn chặng từ tiền kỳ đến bàn giao giúp mỗi khung hình giữ đúng nhịp cảm xúc.',
    },
    {
      key: 'skills',
      order: 5,
      title: 'Năng lực & Công cụ sản xuất',
      desc: 'Bộ công cụ thực chiến từ quay chụp hiện trường đến dựng phim, chỉnh màu và motion.',
    },
    { key: 'experience', order: 6, title: 'Kinh nghiệm & Cộng tác', desc: null },
    { key: 'education', order: 7, title: 'Học vấn', desc: null },
    {
      key: 'contact',
      order: 8,
      title: 'Cùng tạo nên dự án tiếp theo',
      desc: 'Sẵn sàng trao đổi về sản xuất video, cộng tác dự án sáng tạo hoặc vị trí thực tập [DEMO].',
    },
  ];

  for (const s of defaultSections) {
    await prisma.portfolioSection.upsert({
      where: { userId_sectionKey: { userId: owner.id, sectionKey: s.key } },
      create: {
        userId: owner.id,
        sectionKey: s.key,
        titleOverride: s.title,
        descriptionOverride: s.desc,
        isEnabled: true,
        sortOrder: s.order,
      },
      update: {},
    });
  }

  if (!seedDemo) {
    await prisma.userProfile.upsert({
      where: { userId: owner.id },
      create: {
        userId: owner.id,
        displayName: 'Creative Student Portfolio',
        showCareerDirection: false,
        isPublic: false,
      },
      update: {},
    });
    console.log('Seeded minimal non-demo Owner profile.');
    return;
  }

  // Clearly labeled [DEMO] data for local preview & QA
  const heroMedia = await prisma.mediaAsset.create({
    data: {
      userId: owner.id,
      mediaType: 'image',
      sourceType: 'external',
      externalUrl: '/demo/portrait-demo.svg',
      altText: 'Ảnh chân dung minh họa Minh Khánh [DEMO]',
    },
  });

  await prisma.userProfile.upsert({
    where: { userId: owner.id },
    create: {
      userId: owner.id,
      displayName: 'Minh Khánh — [DEMO]',
      fullName: 'Nguyễn Minh Khánh [Dữ liệu minh họa]',
      headline:
        'Kể chuyện bằng hình ảnh chuyển động, nhịp dựng điện ảnh và hệ thống thị giác giàu cảm xúc.',
      shortBio:
        'Sinh viên ngành Truyền thông đa phương tiện tập trung vào sản xuất TVC ngắn, phim tài liệu và thiết kế chuyển động [DEMO].',
      aboutContent:
        'Đây là đoạn giới thiệu minh họa [DEMO] nhằm trình diễn bố cục editorial của Portfolio. Tôi tiếp cận mỗi dự án truyền thông từ cấu trúc câu chuyện: quan sát bối cảnh, thiết lập ngôn ngữ ánh sáng và nhịp dựng sao cho cảm xúc khán giả được dẫn dắt tự nhiên nhất.',
      university: 'Đại học Truyền thông & Sáng tạo [DEMO]',
      major: 'Truyền thông đa phương tiện',
      academicYear: 'Năm 3 · Khóa 2024–2028 [DEMO]',
      showCareerDirection: true,
      location: 'TP. Hồ Chí Minh, Việt Nam [DEMO]',
      availabilityLabel: 'Sẵn sàng cộng tác dự án [DEMO]',
      heroMediaId: heroMedia.id,
      avatarMediaId: heroMedia.id,
      isPublic: true,
    },
    update: {},
  });

  const existingProjects = await prisma.project.count({ where: { userId: owner.id } });
  if (existingProjects === 0) {
    // Tags
    const tagData = [
      { name: 'TVC', slug: 'tvc' },
      { name: 'Video Editing', slug: 'video-editing' },
      { name: 'Documentary', slug: 'documentary' },
      { name: 'Motion Graphics', slug: 'motion-graphics' },
      { name: 'Photography', slug: 'photography' },
    ];
    const tags: Record<string, string> = {};
    for (const t of tagData) {
      const created = await prisma.projectTag.upsert({
        where: { userId_slug: { userId: owner.id, slug: t.slug } },
        create: { userId: owner.id, name: t.name, slug: t.slug },
        update: {},
      });
      tags[t.slug] = created.id;
    }

    // Media assets for projects
    const tvcVideo = await prisma.mediaAsset.create({
      data: {
        userId: owner.id,
        mediaType: 'video',
        sourceType: 'external',
        externalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        provider: 'youtube',
        providerMediaId: 'aqz-KE-bpKQ',
        embedUrl: 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0',
        thumbnailUrl: '/demo/project-tvc.svg',
        altText: 'Khung hình TVC Sớm Mai Roastery [DEMO]',
      },
    });

    const docVideo = await prisma.mediaAsset.create({
      data: {
        userId: owner.id,
        mediaType: 'video',
        sourceType: 'external',
        externalUrl: 'https://vimeo.com/76979871',
        provider: 'vimeo',
        providerMediaId: '76979871',
        embedUrl: 'https://player.vimeo.com/video/76979871?dnt=1',
        thumbnailUrl: '/demo/project-doc.svg',
        altText: 'Khung hình phim tài liệu Nhịp Hẻm 06:00 [DEMO]',
      },
    });

    const motionImg = await prisma.mediaAsset.create({
      data: {
        userId: owner.id,
        mediaType: 'image',
        sourceType: 'external',
        externalUrl: '/demo/project-motion.svg',
        altText: 'Khung hình Motion Graphics Kinetica [DEMO]',
      },
    });

    const lookbookAsset = await prisma.mediaAsset.create({
      data: {
        userId: owner.id,
        mediaType: 'video',
        sourceType: 'external',
        externalUrl: 'https://drive.google.com/file/d/demoFileId123456789/view',
        provider: 'google_drive',
        providerMediaId: 'demoFileId123456789',
        embedUrl: null,
        thumbnailUrl: '/demo/project-lookbook.svg',
        altText: 'Bộ ảnh Lookbook Chất Liệu Mùa Hạ [DEMO]',
      },
    });

    // Projects (4 published + 1 draft)
    const p1 = await prisma.project.create({
      data: {
        userId: owner.id,
        title: 'Sớm Mai Roastery — Brand TVC 60s [DEMO]',
        slug: 'som-mai-roastery-brand-tvc-demo',
        shortDescription:
          'Dự án TVC minh họa [DEMO] kể câu chuyện buổi sáng của một xưởng rang cà phê thủ công qua nhịp cắt nhanh và bảng màu ấm – xanh ngọc.',
        description:
          'Nội dung mô tả chi tiết minh họa [DEMO] cho dự án TVC học phần Sản xuất Video. Nhóm sinh viên thực hiện toàn bộ tiền kỳ, quay trong 1 ngày và dựng hậu kỳ trong 5 ngày.',
        participationType: 'team',
        role: 'Đạo diễn hình ảnh & Biên tập chính [DEMO]',
        tools: ['Premiere Pro', 'DaVinci Resolve', 'Sony FX30 (Demo)'],
        coverMediaId: tvcVideo.id,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-04-15'),
        externalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        isFeatured: true,
        sortOrder: 1,
        publicationStatus: 'published',
        publishedAt: new Date(),
      },
    });
    await prisma.projectTagRelation.createMany({
      data: [
        { projectId: p1.id, tagId: tags['tvc'], userId: owner.id },
        { projectId: p1.id, tagId: tags['video-editing'], userId: owner.id },
      ],
    });
    await prisma.projectMedia.create({
      data: {
        projectId: p1.id,
        mediaAssetId: lookbookAsset.id,
        displayRole: 'gallery',
        caption: 'Contact sheet hậu trường & góc máy cận [DEMO]',
        sortOrder: 1,
      },
    });

    const p2 = await prisma.project.create({
      data: {
        userId: owner.id,
        title: 'Nhịp Hẻm 06:00 — Phim tài liệu ngắn [DEMO]',
        slug: 'nhip-hem-0600-documentary-demo',
        shortDescription:
          'Phim tài liệu ngắn minh họa [DEMO] ghi lại 120 phút đầu ngày tại một xưởng thủ công trong con hẻm nhỏ.',
        participationType: 'academic',
        role: 'Quay phim & Dựng phim [DEMO]',
        tools: ['Premiere Pro', 'Audition', 'DaVinci Resolve'],
        coverMediaId: docVideo.id,
        startDate: new Date('2026-01-10'),
        endDate: new Date('2026-02-20'),
        externalUrl: 'https://vimeo.com/76979871',
        isFeatured: false,
        sortOrder: 2,
        publicationStatus: 'published',
        publishedAt: new Date(),
      },
    });
    await prisma.projectTagRelation.createMany({
      data: [
        { projectId: p2.id, tagId: tags['documentary'], userId: owner.id },
        { projectId: p2.id, tagId: tags['video-editing'], userId: owner.id },
      ],
    });

    const p3 = await prisma.project.create({
      data: {
        userId: owner.id,
        title: 'Kinetica — Bộ nhận diện Motion Festival [DEMO]',
        slug: 'kinetica-motion-festival-identity-demo',
        shortDescription:
          'Hệ thống đồ họa chuyển động và poster minh họa [DEMO] cho tuần lễ chiếu phim sinh viên.',
        participationType: 'personal',
        role: 'Motion Designer & Art Director [DEMO]',
        tools: ['After Effects', 'Illustrator', 'Figma'],
        coverMediaId: motionImg.id,
        startDate: new Date('2025-10-05'),
        endDate: new Date('2025-11-28'),
        externalUrl: 'https://www.behance.net',
        isFeatured: false,
        sortOrder: 3,
        publicationStatus: 'published',
        publishedAt: new Date(),
      },
    });
    await prisma.projectTagRelation.create({
      data: { projectId: p3.id, tagId: tags['motion-graphics'], userId: owner.id },
    });

    const p4 = await prisma.project.create({
      data: {
        userId: owner.id,
        title: 'Chất Liệu Mùa Hạ — Editorial Lookbook [DEMO]',
        slug: 'chat-lieu-mua-ha-lookbook-demo',
        shortDescription:
          'Bộ ảnh thời trang địa phương minh họa [DEMO] chia sẻ qua liên kết Google Drive an toàn.',
        participationType: 'team',
        role: 'Nhiếp ảnh & Hậu kỳ màu [DEMO]',
        tools: ['Lightroom', 'Photoshop'],
        coverMediaId: lookbookAsset.id,
        startDate: new Date('2025-07-01'),
        endDate: new Date('2025-08-12'),
        externalUrl: 'https://drive.google.com/file/d/demoFileId123456789/view',
        isFeatured: false,
        sortOrder: 4,
        publicationStatus: 'published',
        publishedAt: new Date(),
      },
    });
    await prisma.projectTagRelation.create({
      data: { projectId: p4.id, tagId: tags['photography'], userId: owner.id },
    });

    // Draft project (must stay hidden from public API)
    await prisma.project.create({
      data: {
        userId: owner.id,
        title: 'Dự án nháp nội bộ (Ẩn công khai)',
        slug: 'du-an-nhap-noi-bo',
        shortDescription: 'Bản nháp kiểm chứng Draft/Published.',
        publicationStatus: 'draft',
        sortOrder: 5,
      },
    });

    // Skill groups & skills
    const g1 = await prisma.skillGroup.create({
      data: {
        userId: owner.id,
        name: 'Video Editing & Hậu kỳ',
        description: 'Dựng nhịp, chỉnh màu và hoàn thiện âm thanh cho video ngắn & TVC.',
        sortOrder: 1,
      },
    });
    const g2 = await prisma.skillGroup.create({
      data: {
        userId: owner.id,
        name: 'Quay phim & Motion',
        description: 'Bố cục khung hình, ánh sáng tự nhiên và đồ họa chuyển động.',
        sortOrder: 2,
      },
    });
    await prisma.skill.createMany({
      data: [
        {
          userId: owner.id,
          groupId: g1.id,
          name: 'Premiere Pro [DEMO]',
          description: 'Dựng mạch chuyện TVC, cắt nhịp âm thanh và quản lý timeline.',
          proficiencyLabel: 'Thực hành thường xuyên',
          sortOrder: 1,
          publicationStatus: 'published',
        },
        {
          userId: owner.id,
          groupId: g1.id,
          name: 'DaVinci Resolve [DEMO]',
          description: 'Chỉnh màu theo bảng màu phim và LUT dự án.',
          proficiencyLabel: 'Nền tảng vững',
          sortOrder: 2,
          publicationStatus: 'published',
        },
        {
          userId: owner.id,
          groupId: g2.id,
          name: 'After Effects [DEMO]',
          description: 'Title sequence, kinetic typography và chuyển cảnh mượt.',
          proficiencyLabel: 'Nền tảng vững',
          sortOrder: 3,
          publicationStatus: 'published',
        },
        {
          userId: owner.id,
          groupId: g2.id,
          name: 'Quay phim & Nhiếp ảnh Editorial [DEMO]',
          description: 'Xây dựng shotlist, ánh sáng tự nhiên và chụp ảnh chân dung.',
          proficiencyLabel: 'Thực hành thường xuyên',
          sortOrder: 4,
          publicationStatus: 'published',
        },
      ],
    });

    // Social links
    await prisma.socialLink.createMany({
      data: [
        {
          userId: owner.id,
          platform: 'email',
          label: 'minhkhanh.demo@example.com',
          url: 'minhkhanh.demo@example.com',
          isVisible: true,
          sortOrder: 1,
        },
        {
          userId: owner.id,
          platform: 'behance',
          label: 'Behance [DEMO]',
          url: 'https://www.behance.net',
          isVisible: true,
          sortOrder: 2,
        },
        {
          userId: owner.id,
          platform: 'linkedin',
          label: 'LinkedIn [DEMO]',
          url: 'https://www.linkedin.com',
          isVisible: true,
          sortOrder: 3,
        },
      ],
    });

    // Experiences, Educations, Workflow
    await prisma.experience.create({
      data: {
        userId: owner.id,
        position: 'Cộng tác viên Biên tập Video [DEMO]',
        organization: 'CLB Truyền thông & Điện ảnh Sinh viên [DEMO]',
        description: 'Dựng video recap sự kiện, phỏng vấn diễn giả và phối hợp storyboard.',
        achievements: 'Hoàn thiện chuỗi 6 video recap học kỳ đồng nhất [DEMO].',
        startDate: new Date('2025-09-01'),
        isCurrent: true,
        sortOrder: 1,
        publicationStatus: 'published',
      },
    });

    await prisma.education.create({
      data: {
        userId: owner.id,
        institution: 'Đại học Truyền thông & Sáng tạo [DEMO]',
        major: 'Cử nhân Truyền thông đa phương tiện',
        description: 'Tập trung vào Sản xuất Phim ngắn, Biên tập Video và Thiết kế Chuyển động.',
        startDate: new Date('2024-09-01'),
        endDate: new Date('2028-06-30'),
        achievement: 'Nhóm đồ án Xuất sắc học phần Sản xuất Video cơ bản [DEMO].',
        sortOrder: 1,
        publicationStatus: 'published',
      },
    });

    await prisma.workflowStep.createMany({
      data: [
        {
          userId: owner.id,
          title: 'Nghiên cứu & Ý tưởng [DEMO]',
          description: 'Phân tích đề bài, khán giả mục tiêu và chốt thông điệp cốt lõi.',
          sortOrder: 1,
        },
        {
          userId: owner.id,
          title: 'Tiền kỳ & Storyboard [DEMO]',
          description: 'Lập moodboard, bảng màu, shotlist và kế hoạch quay.',
          sortOrder: 2,
        },
        {
          userId: owner.id,
          title: 'Sản xuất & Ghi hình [DEMO]',
          description: 'Kiểm soát bố cục, ánh sáng và âm thanh hiện trường.',
          sortOrder: 3,
        },
        {
          userId: owner.id,
          title: 'Hậu kỳ & Bàn giao [DEMO]',
          description: 'Dựng nhịp, chỉnh màu, hòa âm và xuất định dạng phát hành.',
          sortOrder: 4,
        },
      ],
    });
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
