// Presentation only. Never change the source Knot or convert its units.
export function scaleRecipe(recipe, servings){
  if(!Number.isInteger(servings)||servings<1||servings>100||!Number.isFinite(recipe.servings)||recipe.servings<=0)throw new Error('Choose a serving count between 1 and 100.');
  const result=structuredClone(recipe),factor=servings/recipe.servings;
  result.servings=servings;
  for(const row of result.ingredients||[]){
    if(row.scalable===false||typeof row.quantity!=='number'||!Number.isFinite(row.quantity)||factor===1)continue;
    const scaled=row.quantity*factor;if(!Number.isFinite(scaled))throw new Error('Measurement is too large to scale.');
    row.quantity=Number(scaled.toPrecision(6));
  }
  return result;
}
