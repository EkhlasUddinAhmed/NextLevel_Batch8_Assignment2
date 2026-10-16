import { Model } from 'mongoose';

export const genericFunctionForGetAllDocuments = async (
  model: Model<any>,
  query: Record<string, unknown>,
  searchableFields: string[],
) => {
  //  make a  duplicate for Query.....
  let queryObj = { ...query };

  //  Delete Fields from queryObj to keep email only....
  const deleteFields = ['searchTerm', 'sort', 'limit', 'page', 'fields'];
  deleteFields.forEach((elem) => delete queryObj[elem]);

  console.log({ query, queryObj });

  // Implementing Search Terms...
  const searchTerm =
    typeof query?.searchTerm === 'string' ? query.searchTerm.trim() : '';
  const searchQuery = model.find({
    $or: searchableFields.map((field) => ({
      [field]: { $regex: searchTerm, $options: 'i' },
    })),
  });

  // Impleting Filter Query.....

  const filterQuery = searchQuery.find(queryObj);

  // Implementing sort Query...
  const sort: string =
    typeof query?.sort === 'string'
      ? query.sort.split(',').join(' ')
      : '-createdAt';

  const sortQuery = filterQuery.sort(sort);
  // Implementing limit query
  const limit = Number(query?.limit) || 4;
  const limitQuery = sortQuery.limit(limit);

  // Implementing Paginate Query
  const pageNo = Math.max(1, Number(query?.page) || 1);
  const skip = (pageNo - 1) * limit;

  const paginateQuery = limitQuery.skip(skip);

  const fields =
    typeof query?.fields === 'string' ? query.fields.split(',').join(' ') : '';

  const fieldQueries = paginateQuery.select(fields);

  const totalQueries = fieldQueries.getFilter();
  const totalDocuments = await fieldQueries.model.countDocuments(totalQueries);

  const totalPage = Math.ceil(totalDocuments / limit);

  return {
    totalPage,
    pageNo,
    limit,
    totalDocuments,
    fieldQueries,
  };
};
