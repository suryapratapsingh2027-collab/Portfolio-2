import crudFactory from './crud.factory.js';
import Skill from '../models/Skill.js';
import Project from '../models/Project.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';

export const skills = crudFactory(Skill, {
  label: 'Skill',
  publicFilter: { enabled: true },
  fields: ['name', 'category', 'icon', 'level', 'invertInDark', 'showInHero', 'enabled', 'order'],
});

export const projects = crudFactory(Project, {
  label: 'Project',
  publicFilter: { published: true },
  sort: { featured: -1, order: 1, createdAt: -1 },
  fields: ['title', 'shortDescription', 'description', 'category', 'technologies', 'image', 'liveUrl', 'githubUrl', 'featured', 'published', 'order'],
});

export const experience = crudFactory(Experience, {
  label: 'Experience',
  publicFilter: { visible: true },
  sort: { order: 1, startDate: -1 },
  fields: ['company', 'designation', 'employmentType', 'location', 'startDate', 'endDate', 'current', 'description', 'responsibilities', 'technologies', 'visible', 'order'],
});

export const education = crudFactory(Education, {
  label: 'Education',
  publicFilter: { visible: true },
  sort: { order: 1, startYear: -1 },
  fields: ['institution', 'degree', 'fieldOfStudy', 'board', 'location', 'startYear', 'endYear', 'current', 'grade', 'description', 'image', 'visible', 'order'],
});
