import slugify from 'slugify';
import Event from '../models/Event';

export const generateUniqueSlug = async (title: string): Promise<string> => {
    const base = slugify(title, { lower: true, strict: true });
    let slug = base;
    let counter = 1;
    while (await Event.findOne({ slug })) {
        slug = `${base}-${counter++}`;
    }
    return slug;
};

export const paginate = (page: number = 1, limit: number = 10) => {
    const take = Math.min(limit, 50);
    const skip = (page - 1) * take;
    return { take, skip };
};
